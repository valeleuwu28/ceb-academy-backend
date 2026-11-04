import type { EnrollmentRepository } from "@core/ports/EnrollmentRepository.js";
import type { ProgressRepository } from "@core/ports/ProgressRepository.js";
import { NotFoundError } from "@core/domain/errors/NotFoundError.js";

export function makeGetLessonProgressByCourse(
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

    const lessons = await progressRepo.getLessonProgressByEnrollment(
      enrollment.id,
    );

    return lessons.filter((l) => l.completed);
  };
}
