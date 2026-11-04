export type QuestionType = "MULTIPLE_CHOICE" | "TRUE_FALSE" | "MULTIPLE_SELECT";

export interface QuestionOption {
  id: number;
  text: string;
}

export interface Question {
  id: number;
  text: string;
  type: QuestionType;
  points: number;
  options: QuestionOption[];
  // ⚠️ NO exponemos `isCorrect` al cliente
}

export interface Quiz {
  id: number;
  moduleId: number;
  title: string;
  description: string | null;
  passingScore: number;
  maxAttempts: number | null;
  questions: Question[];
}

export interface QuizResult {
  attemptId: number;
  score: number;
  passed: boolean;
  correctAnswers: number;
  totalQuestions: number;
  details: Array<{
    questionId: number;
    selectedOptionId: number | null;
    isCorrect: boolean;
  }>;
}
