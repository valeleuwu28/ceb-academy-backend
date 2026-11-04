import type {
  AdminQuizRepository,
  CreateQuestionInput,
  UpdateQuestionInput,
  CreateOptionInput,
  UpdateOptionInput,
  UpdateQuizInput,
} from "@core/ports/AdminQuizRepository.js";
import type {
  AdminQuizDetail,
  AdminQuizQuestion,
  AdminQuizOption,
  AdminQuestionType,
} from "@core/domain/entities/AdminQuiz.js";
import { query } from "@shared/config/db.js";
import { NotFoundError } from "@core/domain/errors/NotFoundError.js";

interface QuizRow {
  id: number;
  module_id: number;
  title: string;
  description: string | null;
  passing_score: string;
  max_attempts: number | null;
  shuffle_questions: boolean;
}

interface QuestionRow {
  id: number;
  quiz_id: number;
  question_text: string;
  question_type: string;
  points: string;
  explanation: string | null;
  order_number: number;
}

interface OptionRow {
  id: number;
  question_id: number;
  option_text: string;
  is_correct: boolean;
  order_number: number;
}

export class PostgresAdminQuizRepository implements AdminQuizRepository {
  async findByModule(moduleId: number): Promise<AdminQuizDetail | null> {
    const [quiz] = await query<QuizRow>(
      `SELECT id, module_id, title, description, passing_score, max_attempts, shuffle_questions
       FROM quizzes WHERE module_id = $1 LIMIT 1`,
      [moduleId],
    );
    if (!quiz) return null;

    const quizId = Number(quiz.id);

    const questions = await query<QuestionRow>(
      `SELECT id, quiz_id, question_text, question_type, points, explanation, order_number
       FROM questions WHERE quiz_id = $1 ORDER BY order_number ASC`,
      [quizId],
    );

    const questionIds = questions.map((q) => Number(q.id));

    const options =
      questionIds.length > 0
        ? await query<OptionRow>(
            `SELECT id, question_id, option_text, is_correct, order_number
             FROM question_options
             WHERE question_id = ANY($1::bigint[])
             ORDER BY order_number ASC`,
            [questionIds],
          )
        : [];

    const questionsHydrated: AdminQuizQuestion[] = questions.map((q) => {
      const qid = Number(q.id);
      const opts: AdminQuizOption[] = options
        .filter((o) => Number(o.question_id) === qid)
        .map((o) => ({
          id: Number(o.id),
          optionText: o.option_text,
          isCorrect: o.is_correct,
          orderNumber: o.order_number,
        }));

      return {
        id: qid,
        questionText: q.question_text,
        questionType: q.question_type as AdminQuestionType,
        points: Number(q.points),
        explanation: q.explanation,
        orderNumber: q.order_number,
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
      shuffleQuestions: quiz.shuffle_questions,
      questions: questionsHydrated,
    };
  }

  async updateQuiz(input: UpdateQuizInput): Promise<void> {
    const fields: string[] = [];
    const values: unknown[] = [];
    let idx = 1;

    if (input.title !== undefined) {
      fields.push(`title = $${idx++}`);
      values.push(input.title);
    }
    if (input.description !== undefined) {
      fields.push(`description = $${idx++}`);
      values.push(input.description);
    }
    if (input.passingScore !== undefined) {
      fields.push(`passing_score = $${idx++}`);
      values.push(input.passingScore);
    }
    if (input.maxAttempts !== undefined) {
      fields.push(`max_attempts = $${idx++}`);
      values.push(input.maxAttempts);
    }
    if (input.shuffleQuestions !== undefined) {
      fields.push(`shuffle_questions = $${idx++}`);
      values.push(input.shuffleQuestions);
    }

    if (fields.length === 0) return;
    fields.push(`updated_at = NOW()`);
    values.push(input.quizId);

    await query(
      `UPDATE quizzes SET ${fields.join(", ")} WHERE id = $${idx}`,
      values,
    );
  }

  async createQuestion(input: CreateQuestionInput): Promise<{ id: number }> {
    const [max] = await query<{ max: string | null }>(
      `SELECT MAX(order_number)::text AS max FROM questions WHERE quiz_id = $1`,
      [input.quizId],
    );
    const orderNumber = Number(max?.max ?? 0) + 1;

    const [row] = await query<{ id: number }>(
      `INSERT INTO questions (quiz_id, question_text, question_type, points, explanation, order_number)
       VALUES ($1, $2, $3, $4, $5, $6) RETURNING id`,
      [
        input.quizId,
        input.questionText,
        input.questionType,
        input.points ?? 1,
        input.explanation ?? null,
        orderNumber,
      ],
    );

    return { id: Number(row.id) };
  }

  async updateQuestion(input: UpdateQuestionInput): Promise<void> {
    const fields: string[] = [];
    const values: unknown[] = [];
    let idx = 1;

    if (input.questionText !== undefined) {
      fields.push(`question_text = $${idx++}`);
      values.push(input.questionText);
    }
    if (input.questionType !== undefined) {
      fields.push(`question_type = $${idx++}`);
      values.push(input.questionType);
    }
    if (input.points !== undefined) {
      fields.push(`points = $${idx++}`);
      values.push(input.points);
    }
    if (input.explanation !== undefined) {
      fields.push(`explanation = $${idx++}`);
      values.push(input.explanation);
    }

    if (fields.length === 0) return;
    fields.push(`updated_at = NOW()`);
    values.push(input.questionId);

    await query(
      `UPDATE questions SET ${fields.join(", ")} WHERE id = $${idx}`,
      values,
    );
  }

  async deleteQuestion(questionId: number): Promise<void> {
    await query(`DELETE FROM question_options WHERE question_id = $1`, [
      questionId,
    ]);
    await query(`DELETE FROM questions WHERE id = $1`, [questionId]);
  }

  async reorderQuestions(quizId: number, orderedIds: number[]): Promise<void> {
    for (let i = 0; i < orderedIds.length; i++) {
      await query(
        `UPDATE questions SET order_number = $2 WHERE id = $1 AND quiz_id = $3`,
        [orderedIds[i], i + 1, quizId],
      );
    }
  }

  async createOption(input: CreateOptionInput): Promise<{ id: number }> {
    const [max] = await query<{ max: string | null }>(
      `SELECT MAX(order_number)::text AS max FROM question_options WHERE question_id = $1`,
      [input.questionId],
    );
    const orderNumber = Number(max?.max ?? 0) + 1;

    const [row] = await query<{ id: number }>(
      `INSERT INTO question_options (question_id, option_text, is_correct, order_number)
       VALUES ($1, $2, $3, $4) RETURNING id`,
      [
        input.questionId,
        input.optionText,
        input.isCorrect ?? false,
        orderNumber,
      ],
    );

    return { id: Number(row.id) };
  }

  async updateOption(input: UpdateOptionInput): Promise<void> {
    const fields: string[] = [];
    const values: unknown[] = [];
    let idx = 1;

    if (input.optionText !== undefined) {
      fields.push(`option_text = $${idx++}`);
      values.push(input.optionText);
    }
    if (input.isCorrect !== undefined) {
      fields.push(`is_correct = $${idx++}`);
      values.push(input.isCorrect);
    }

    if (fields.length === 0) return;
    values.push(input.optionId);

    await query(
      `UPDATE question_options SET ${fields.join(", ")} WHERE id = $${idx}`,
      values,
    );
  }

  async deleteOption(optionId: number): Promise<void> {
    await query(`DELETE FROM question_options WHERE id = $1`, [optionId]);
  }
}
