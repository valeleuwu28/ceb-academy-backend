export type CourseStatus = "DRAFT" | "PUBLISHED" | "ARCHIVED";

export interface Course {
  id: number;
  title: string;
  slug: string;
  description: string | null;
  shortDescription: string | null;
  imageUrl: string | null;
  status: CourseStatus;
  totalModules: number;
  sectionId?: number;
  sectionName?: string;
}

export interface CourseWithModules extends Course {
  modules: ModuleWithContent[];
}

export interface ModuleWithContent {
  id: number;
  courseId: number;
  title: string;
  description: string | null;
  orderNumber: number;
  passingScore: number;
  lessons: LessonSummary[];
  quiz: QuizSummary | null;
}

export interface LessonSummary {
  id: number;
  moduleId: number;
  title: string;
  description: string | null;
  orderNumber: number;
  estimatedMinutes: number | null;
}

export interface QuizSummary {
  id: number;
  moduleId: number;
  title: string;
  passingScore: number;
  questionCount: number;
}
