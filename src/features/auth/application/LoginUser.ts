import type { UserRepository } from "@core/ports/UserRepository.js";
import type { User } from "@core/domain/entities/User.js";
import { verifyPassword } from "@shared/utils/password.js";
import { signToken } from "@shared/utils/jwt.js";
import { AuthError } from "@core/domain/errors/AuthError.js";
import { DomainError } from "@core/domain/errors/DomainError.js";

export interface LoginUserInput {
  identifier: string; // email o username
  password: string;
}

export interface LoginUserOutput {
  user: User;
  token: string;
}

export function makeLoginUser(userRepo: UserRepository) {
  return async (input: LoginUserInput): Promise<LoginUserOutput> => {
    const found = await userRepo.findByEmailOrUsername(input.identifier);

    if (!found) {
      throw new AuthError(
        "Correo o contraseña incorrectos",
        "INVALID_CREDENTIALS",
      );
    }

    if (!found.isActive) {
      throw new DomainError(
        "Tu cuenta está desactivada. Contacta al administrador.",
        403,
        "ACCOUNT_DISABLED",
      );
    }

    const ok = await verifyPassword(input.password, found.passwordHash);
    if (!ok) {
      throw new AuthError(
        "Correo o contraseña incorrectos",
        "INVALID_CREDENTIALS",
      );
    }

    await userRepo.updateLastLogin(found.id);

    const { passwordHash: _ph, ...user } = found;

    const token = signToken({
      sub: user.id,
      email: user.email,
      role: user.role,
    });

    return { user, token };
  };
}
