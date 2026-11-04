export interface AdminLessonSummary {
  id: number;
  title: string;
  orderNumber: number;
  estimatedMinutes: number | null;
  contentBlocksCount: number;
}

export interface AdminQuizSummary {
  id: number;
  title: string;
  passingScore: number;
  questionCount: number;
}

export interface AdminModuleSummary {
  id: number;
  title: string;
  description: string | null;
  orderNumber: number;
  passingScore: number;
  lessonsCount: number;
  lessons: AdminLessonSummary[];
  quiz: AdminQuizSummary | null;
}

export interface AdminCourseSummary {
  id: number;
  title: string;
  slug: string;
  sectionId: number | null; // <-- AGREGAR ESTO
  sectionName: string | null;
  shortDescription: string | null;
  status: "DRAFT" | "PUBLISHED" | "ARCHIVED";
  imageUrl: string | null;
  createdAt: string;
  modulesCount: number;
  lessonsCount: number;
  enrollmentsCount: number;
  completedEnrollmentsCount: number;
  certificatesCount: number;
  modules: AdminModuleSummary[];
}
