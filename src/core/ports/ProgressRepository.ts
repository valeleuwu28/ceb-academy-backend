import type {
  ModuleProgress,
  LessonProgress,
} from "@core/domain/entities/Enrollment.js";

export interface ProgressRepository {
  // Lecciones
  markLessonComplete(
    enrollmentId: number,
    lessonId: number,
  ): Promise<LessonProgress>;
  getLessonProgressByEnrollment(
    enrollmentId: number,
  ): Promise<LessonProgress[]>;

  // Módulos
  getModuleProgress(
    enrollmentId: number,
    moduleId: number,
  ): Promise<ModuleProgress | null>;
  getModuleProgressByEnrollment(
    enrollmentId: number,
  ): Promise<ModuleProgress[]>;
  markModuleComplete(
    enrollmentId: number,
    moduleId: number,
    score: number,
  ): Promise<ModuleProgress>;
}
