import type {
  AdminQuizDetail,
  AdminQuestionType,
} from "@core/domain/entities/AdminQuiz.js";

export interface CreateQuestionInput {
  quizId: number;
  questionText: string;
  questionType: AdminQuestionType;
  points?: number;
  explanation?: string;
}

export interface UpdateQuestionInput {
  questionId: number;
  questionText?: string;
  questionType?: AdminQuestionType;
  points?: number;
  explanation?: string;
}

export interface CreateOptionInput {
  questionId: number;
  optionText: string;
  isCorrect?: boolean;
}

export interface UpdateOptionInput {
  optionId: number;
  optionText?: string;
  isCorrect?: boolean;
}

export interface UpdateQuizInput {
  quizId: number;
  title?: string;
  description?: string;
  passingScore?: number;
  maxAttempts?: number | null;
  shuffleQuestions?: boolean;
}

export interface AdminQuizRepository {
  findByModule(moduleId: number): Promise<AdminQuizDetail | null>;
  updateQuiz(input: UpdateQuizInput): Promise<void>;

  createQuestion(input: CreateQuestionInput): Promise<{ id: number }>;
  updateQuestion(input: UpdateQuestionInput): Promise<void>;
  deleteQuestion(questionId: number): Promise<void>;
  reorderQuestions(quizId: number, orderedIds: number[]): Promise<void>;

  createOption(input: CreateOptionInput): Promise<{ id: number }>;
  updateOption(input: UpdateOptionInput): Promise<void>;
  deleteOption(optionId: number): Promise<void>;
}
