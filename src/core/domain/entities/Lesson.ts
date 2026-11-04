export type LessonContentType =
  | "TEXT"
  | "IMAGE"
  | "VIDEO"
  | "AUDIO"
  | "PDF"
  | "FLASHCARD"
  | "TABS";

export interface LessonContentBlock {
  id: number;
  type: LessonContentType;
  order: number;
  isRequired: boolean;
  data: unknown; // contenido específico según el tipo
}

export interface Lesson {
  id: number;
  moduleId: number;
  title: string;
  description: string | null;
  orderNumber: number;
  estimatedMinutes: number | null;
  contents: LessonContentBlock[];
}

export interface LessonWithContext extends Lesson {
  previousLessonId: number | null;
  nextLessonId: number | null;
  moduleTitle: string;
  moduleOrderNumber: number;
  totalLessonsInModule: number;
}
