import type { AdminRepository, Section } from "@core/ports/AdminRepository.js";

export function makeGetMySections(adminRepo: AdminRepository) {
  return async (userId: number): Promise<Section[]> => {
    return adminRepo.getMySections(userId);
  };
}
