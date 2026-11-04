import type { EnrollmentRepository } from "@core/ports/EnrollmentRepository.js";
import type { ProgressRepository } from "@core/ports/ProgressRepository.js";
import { NotFoundError } from "@core/domain/errors/NotFoundError.js";

export function makeGetModuleProgressByCourse(
  enrollmentRepo: EnrollmentRepository,
  progressRepo: ProgressRepository,
) {
  return async (userId: number, courseId: number) => {
    const enrollment = await enrollmentRepo.findByUserAndCourse(
      userId,
      courseId,
    );
    if (!enrollment) {
      throw new NotFoundError("No estás inscrito en este curso");
    }

    return progressRepo.getModuleProgressByEnrollment(enrollment.id);
  };
}
