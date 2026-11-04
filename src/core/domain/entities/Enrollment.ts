export type EnrollmentStatus = "IN_PROGRESS" | "COMPLETED" | "DROPPED";

export interface Enrollment {
  id: number;
  userId: number;
  courseId: number;
  status: EnrollmentStatus;
  progressPct: number;
  startedAt: Date;
  completedAt: Date | null;
  lastAccessAt: Date | null;
}

export interface ModuleProgress {
  id: number;
  enrollmentId: number;
  moduleId: number;
  completed: boolean;
  bestScore: number | null;
  attemptsCount: number;
  completedAt: Date | null;
}

export interface LessonProgress {
  id: number;
  enrollmentId: number;
  lessonId: number;
  completed: boolean;
  completedAt: Date | null;
}
