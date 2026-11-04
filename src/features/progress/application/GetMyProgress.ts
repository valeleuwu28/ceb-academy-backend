import type { ProgressRepository } from "@core/ports/ProgressRepository.js";

export function makeGetMyProgress(progressRepo: ProgressRepository) {
  return async (enrollmentId: number) => {
    const [lessons, modules] = await Promise.all([
      progressRepo.getLessonProgressByEnrollment(enrollmentId),
      progressRepo.getModuleProgressByEnrollment(enrollmentId),
    ]);
    return { lessons, modules };
  };
}
