import type { EnrollmentRepository } from "@core/ports/EnrollmentRepository.js";
import type { Enrollment } from "@core/domain/entities/Enrollment.js";

export function makeGetMyEnrollments(enrollmentRepo: EnrollmentRepository) {
  return async (userId: number): Promise<Enrollment[]> => {
    return enrollmentRepo.findAllByUser(userId);
  };
}
