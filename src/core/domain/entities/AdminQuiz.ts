export type AdminQuestionType =
  | "MULTIPLE_CHOICE"
  | "TRUE_FALSE"
  | "MULTIPLE_SELECT";

export interface AdminQuizOption {
  id: number;
  optionText: string;
  isCorrect: boolean;
  orderNumber: number;
}

export interface AdminQuizQuestion {
  id: number;
  questionText: string;
  questionType: AdminQuestionType;
  points: number;
  explanation: string | null;
  orderNumber: number;
  options: AdminQuizOption[];
}

export interface AdminQuizDetail {
  id: number;
  moduleId: number;
  title: string;
  description: string | null;
  passingScore: number;
  maxAttempts: number | null;
  shuffleQuestions: boolean;
  questions: AdminQuizQuestion[];
}
