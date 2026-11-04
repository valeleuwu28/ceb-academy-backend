import type { EnrollmentRepository } from "@core/ports/EnrollmentRepository.js";
import type { Enrollment } from "@core/domain/entities/Enrollment.js";

export function makeEnrollInCourse(enrollmentRepo: EnrollmentRepository) {
  return async (userId: number, courseId: number): Promise<Enrollment> => {
    const existing = await enrollmentRepo.findByUserAndCourse(userId, courseId);
    if (existing) return existing;

    return enrollmentRepo.create(userId, courseId);
  };
}
