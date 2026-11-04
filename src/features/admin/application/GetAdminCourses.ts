import type { AdminRepository } from "@core/ports/AdminRepository.js";
import type { AdminCourseSummary } from "@core/domain/entities/Admin.js";

export function makeGetAdminCourses(adminRepo: AdminRepository) {
  // ✅ AQUÍ AGREGAMOS EL userId
  return async (userId: number): Promise<AdminCourseSummary[]> => {
    return adminRepo.getCoursesWithStats(userId);
  };
}
