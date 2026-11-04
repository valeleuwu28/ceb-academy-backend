import type { Quiz, QuizResult } from "@core/domain/entities/Quiz.js";

export interface SubmitQuizInput {
  quizId: number;
  userId: number;
  enrollmentId: number;
  answers: Array<{
    questionId: number;
    selectedOptionId: number | null;
  }>;
}

export interface QuizRepository {
  /** Devuelve el quiz del módulo con N preguntas aleatorias */
  getQuizByModule(moduleId: number, sampleSize: number): Promise<Quiz | null>;

  /** Evalúa, guarda el intento y devuelve el resultado */
  submitAttempt(input: SubmitQuizInput): Promise<QuizResult>;

  /** Devuelve las respuestas correctas de un conjunto de preguntas */
  getCorrectOptions(questionIds: number[]): Promise<Map<number, number>>;
}
