import type { EnrollmentRepository } from "@core/ports/EnrollmentRepository.js";
import type { ProgressRepository } from "@core/ports/ProgressRepository.js";
import type { ModuleProgress } from "@core/domain/entities/Enrollment.js";
import { NotFoundError } from "@core/domain/errors/NotFoundError.js";
import { query } from "@shared/config/db.js";

export interface MarkModuleCompleteInput {
  userId: number;
  moduleId: number;
  score: number;
}

export function makeMarkModuleComplete(
  enrollmentRepo: EnrollmentRepository,
  progressRepo: ProgressRepository,
) {
  return async (input: MarkModuleCompleteInput): Promise<ModuleProgress> => {
    const rows = await query<{ course_id: number }>(
      `SELECT course_id FROM modules WHERE id = $1`,
      [input.moduleId],
    );
    if (!rows[0]) throw new NotFoundError("Módulo no encontrado");

    const enrollment = await enrollmentRepo.findByUserAndCourse(
      input.userId,
      Number(rows[0].course_id),
    );
    if (!enrollment) {
      throw new NotFoundError("No estás inscrito en este curso");
    }

    const moduleProgress = await progressRepo.markModuleComplete(
      enrollment.id,
      input.moduleId,
      input.score,
    );

    await enrollmentRepo.touchLastAccess(enrollment.id);

    return moduleProgress;
  };
}
