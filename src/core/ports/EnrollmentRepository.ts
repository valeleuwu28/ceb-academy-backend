import type { Enrollment } from "@core/domain/entities/Enrollment.js";

export interface EnrollmentRepository {
  findByUserAndCourse(
    userId: number,
    courseId: number,
  ): Promise<Enrollment | null>;
  findAllByUser(userId: number): Promise<Enrollment[]>;
  create(userId: number, courseId: number): Promise<Enrollment>;
  updateProgress(enrollmentId: number, progressPct: number): Promise<void>;
  markCompleted(enrollmentId: number): Promise<void>;
  touchLastAccess(enrollmentId: number): Promise<void>;
}
