import type { EnrollmentRepository } from "@core/ports/EnrollmentRepository.js";
import type { ProgressRepository } from "@core/ports/ProgressRepository.js";
import type { LessonProgress } from "@core/domain/entities/Enrollment.js";
import { NotFoundError } from "@core/domain/errors/NotFoundError.js";
import { query } from "@shared/config/db.js";

export interface MarkLessonCompleteInput {
  userId: number;
  lessonId: number;
}

export function makeMarkLessonComplete(
  enrollmentRepo: EnrollmentRepository,
  progressRepo: ProgressRepository,
) {
  return async (input: MarkLessonCompleteInput): Promise<LessonProgress> => {
    // 1. Obtener el curso y módulo al que pertenece la lección
    const [row] = await query<{ course_id: number; module_id: number }>(
      `SELECT m.course_id, l.module_id
       FROM lessons l
       JOIN modules m ON m.id = l.module_id
       WHERE l.id = $1 AND l.deleted_at IS NULL`,
      [input.lessonId],
    );
    if (!row) throw new NotFoundError("Lección no encontrada");

    const courseId = Number(row.course_id);
    const moduleId = Number(row.module_id);

    // 2. Verificar inscripción
    const enrollment = await enrollmentRepo.findByUserAndCourse(
      input.userId,
      courseId,
    );
    if (!enrollment) {
      throw new NotFoundError("No estás inscrito en este curso");
    }

    // 3. Marcar la lección como completada
    const lessonProgress = await progressRepo.markLessonComplete(
      enrollment.id,
      input.lessonId,
    );

    await enrollmentRepo.touchLastAccess(enrollment.id);

    // 4. Verificar si el módulo tiene quiz
    const [quizRow] = await query<{ id: number }>(
      `SELECT id FROM quizzes WHERE module_id = $1 LIMIT 1`,
      [moduleId],
    );
    const hasQuiz = Boolean(quizRow);

    // 5. Si NO tiene quiz, verificar si todas las lecciones están completas
    if (!hasQuiz) {
      const [counts] = await query<{
        total: string;
        completed: string;
      }>(
        `SELECT
           COUNT(*)::text AS total,
           COUNT(*) FILTER (WHERE lp.completed = TRUE)::text AS completed
         FROM lessons l
         LEFT JOIN lesson_progress lp
           ON lp.lesson_id = l.id AND lp.enrollment_id = $1
         WHERE l.module_id = $2 AND l.deleted_at IS NULL`,
        [enrollment.id, moduleId],
      );

      const total = Number(counts?.total ?? 0);
      const done = Number(counts?.completed ?? 0);

      if (total > 0 && done >= total) {
        const existing = await progressRepo.getModuleProgress(
          enrollment.id,
          moduleId,
        );

        if (!existing?.completed) {
          // Score = 100 porque no hay quiz que evaluar
          await progressRepo.markModuleComplete(enrollment.id, moduleId, 100);
        }
      }
    }

    // 6. Recalcular el progreso total del curso
    await recalcCourseProgress(enrollment.id, enrollmentRepo);

    return lessonProgress;
  };
}

/**
 * Recalcula el % de progreso del curso basado en:
 * - Lecciones completadas / total de lecciones
 */
async function recalcCourseProgress(
  enrollmentId: number,
  enrollmentRepo: EnrollmentRepository,
) {
  const [row] = await query<{
    total: string;
    completed: string;
  }>(
    `SELECT
       COUNT(DISTINCT l.id)::text AS total,
       COUNT(DISTINCT lp.lesson_id) FILTER (WHERE lp.completed = TRUE)::text AS completed
     FROM enrollments e
     JOIN modules m ON m.course_id = e.course_id AND m.deleted_at IS NULL
     JOIN lessons l ON l.module_id = m.id AND l.deleted_at IS NULL
     LEFT JOIN lesson_progress lp
       ON lp.lesson_id = l.id AND lp.enrollment_id = e.id
     WHERE e.id = $1`,
    [enrollmentId],
  );

  const total = Number(row?.total ?? 0);
  const done = Number(row?.completed ?? 0);
  const pct = total === 0 ? 0 : Math.round((done / total) * 100);

  await enrollmentRepo.updateProgress(enrollmentId, pct);

  if (pct >= 100) {
    await enrollmentRepo.markCompleted(enrollmentId);
  }
}
