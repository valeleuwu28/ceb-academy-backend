import type {
  QuizRepository,
  SubmitQuizInput,
} from "@core/ports/QuizRepository.js";
import type {
  Quiz,
  Question,
  QuestionOption,
  QuizResult,
} from "@core/domain/entities/Quiz.js";
import { query } from "@shared/config/db.js";

interface QuizRow {
  id: number;
  module_id: number;
  title: string;
  description: string | null;
  passing_score: string;
  max_attempts: number | null;
}

interface QuestionRow {
  id: number;
  quiz_id: number;
  question_text: string;
  question_type: string;
  points: string;
}

interface OptionRow {
  id: number;
  question_id: number;
  option_text: string;
  is_correct: boolean;
}

export class PostgresQuizRepository implements QuizRepository {
  /**
   * Obtiene el quiz del módulo con N preguntas aleatorias.
   */
  async getQuizByModule(
    moduleId: number,
    sampleSize: number,
  ): Promise<Quiz | null> {
    // 1. Obtener el quiz del módulo
    const [quiz] = await query<QuizRow>(
      `SELECT id, module_id, title, description, passing_score, max_attempts
       FROM quizzes
       WHERE module_id = $1
       LIMIT 1`,
      [moduleId],
    );
    if (!quiz) return null;

    const quizId = Number(quiz.id);

    // 2. Obtener N preguntas aleatorias
    const questions = await query<QuestionRow>(
      `SELECT id, quiz_id, question_text, question_type, points
       FROM questions
       WHERE quiz_id = $1
       ORDER BY RANDOM()
       LIMIT $2`,
      [quizId, sampleSize],
    );

    if (questions.length === 0) {
      return {
        id: quizId,
        moduleId: Number(quiz.module_id),
        title: quiz.title,
        description: quiz.description,
        passingScore: Number(quiz.passing_score),
        maxAttempts: quiz.max_attempts,
        questions: [],
      };
    }

    // 3. Obtener opciones de esas preguntas (SIN exponer is_correct)
    const questionIds = questions.map((q) => Number(q.id));
    const options = await query<OptionRow>(
      `SELECT id, question_id, option_text, is_correct
       FROM question_options
       WHERE question_id = ANY($1::bigint[])
       ORDER BY order_number ASC`,
      [questionIds],
    );

    // 4. Hidratar
    const questionsHydrated: Question[] = questions.map((q) => {
      const qid = Number(q.id);
      const opts: QuestionOption[] = options
        .filter((o) => Number(o.question_id) === qid)
        .map((o) => ({
          id: Number(o.id),
          text: o.option_text,
          // NO exponemos is_correct
        }));

      return {
        id: qid,
        text: q.question_text,
        type: q.question_type as Question["type"],
        points: Number(q.points),
        options: opts,
      };
    });

    return {
      id: quizId,
      moduleId: Number(quiz.module_id),
      title: quiz.title,
      description: quiz.description,
      passingScore: Number(quiz.passing_score),
      maxAttempts: quiz.max_attempts,
      questions: questionsHydrated,
    };
  }

  /**
   * Obtiene el map { questionId → correctOptionId }
   */
  async getCorrectOptions(questionIds: number[]): Promise<Map<number, number>> {
    if (questionIds.length === 0) return new Map();

    const rows = await query<{ question_id: number; id: number }>(
      `SELECT question_id, id
       FROM question_options
       WHERE question_id = ANY($1::bigint[]) AND is_correct = TRUE`,
      [questionIds],
    );

    const map = new Map<number, number>();
    rows.forEach((r) => map.set(Number(r.question_id), Number(r.id)));
    return map;
  }

  /**
   * Evalúa el intento, guarda quiz_attempts + quiz_answers y devuelve el resultado.
   */
  async submitAttempt(input: SubmitQuizInput): Promise<QuizResult> {
    const correctMap = await this.getCorrectOptions(
      input.answers.map((a) => a.questionId),
    );

    // 1. Evaluar
    const details = input.answers.map((a) => ({
      questionId: a.questionId,
      selectedOptionId: a.selectedOptionId,
      isCorrect:
        a.selectedOptionId !== null &&
        correctMap.get(a.questionId) === a.selectedOptionId,
    }));

    const correctAnswers = details.filter((d) => d.isCorrect).length;
    const totalQuestions = details.length;
    const score =
      totalQuestions > 0
        ? Math.round((correctAnswers / totalQuestions) * 100)
        : 0;

    // 2. Obtener el passing_score del quiz
    const [quizRow] = await query<{ passing_score: string }>(
      `SELECT passing_score FROM quizzes WHERE id = $1`,
      [input.quizId],
    );
    const passingScore = quizRow ? Number(quizRow.passing_score) : 60;
    const passed = score >= passingScore;

    // 3. Insertar el intento
    const [attempt] = await query<{ id: number }>(
      `INSERT INTO quiz_attempts 
         (quiz_id, user_id, enrollment_id, score, passed, completed_at)
       VALUES ($1, $2, $3, $4, $5, NOW())
       RETURNING id`,
      [input.quizId, input.userId, input.enrollmentId, score, passed],
    );

    const attemptId = Number(attempt.id);

    // 4. Insertar las respuestas
    if (details.length > 0) {
      const values: string[] = [];
      const params: unknown[] = [];
      let idx = 1;

      details.forEach((d) => {
        values.push(`($${idx++}, $${idx++}, $${idx++}, $${idx++}, $${idx++})`);
        params.push(
          attemptId,
          d.questionId,
          d.selectedOptionId,
          d.isCorrect,
          d.isCorrect ? 1 : 0,
        );
      });

      await query(
        `INSERT INTO quiz_answers 
           (quiz_attempt_id, question_id, selected_option_id, is_correct, points_awarded)
         VALUES ${values.join(", ")}`,
        params,
      );
    }

    return {
      attemptId,
      score,
      passed,
      correctAnswers,
      totalQuestions,
      details,
    };
  }
}
