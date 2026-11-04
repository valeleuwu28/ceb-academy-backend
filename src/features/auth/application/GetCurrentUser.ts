import type { UserRepository } from "@core/ports/UserRepository.js";
import type { User } from "@core/domain/entities/User.js";
import { NotFoundError } from "@core/domain/errors/NotFoundError.js";

export function makeGetCurrentUser(userRepo: UserRepository) {
  return async (userId: number): Promise<User> => {
    const user = await userRepo.findById(userId);
    if (!user) {
      throw new NotFoundError("Usuario no encontrado");
    }
    return user;
  };
}
