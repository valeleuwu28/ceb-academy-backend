import type {
  AdminRepository,
  AdminStats,
} from "@core/ports/AdminRepository.js";

export function makeGetAdminStats(adminRepo: AdminRepository) {
  return async (userId: number): Promise<AdminStats> => {
    return adminRepo.getStats(userId);
  };
}
