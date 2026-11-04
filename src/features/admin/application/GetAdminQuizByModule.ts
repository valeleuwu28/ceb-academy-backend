import type { AdminQuizRepository } from "@core/ports/AdminQuizRepository.js";

export function makeGetAdminQuizByModule(repo: AdminQuizRepository) {
  return async (moduleId: number) => repo.findByModule(moduleId);
}
