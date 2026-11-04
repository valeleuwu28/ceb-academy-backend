import type { UserRepository } from "@core/ports/UserRepository.js";
import type { User } from "@core/domain/entities/User.js";
import { hashPassword } from "@shared/utils/password.js";
import { signToken } from "@shared/utils/jwt.js";
import { DomainError } from "@core/domain/errors/DomainError.js";

export interface RegisterUserInput {
  username: string;
  email: string;
  password: string;
  fullName?: string;
}

export interface RegisterUserOutput {
  user: User;
  token: string;
}

const DEFAULT_STUDENT_ROLE_ID = 3;

export function makeRegisterUser(userRepo: UserRepository) {
  return async (input: RegisterUserInput): Promise<RegisterUserOutput> => {
    const existingEmail = await userRepo.findByEmail(input.email);
    if (existingEmail) {
      throw new DomainError(
        "Ya existe una cuenta con ese correo",
        409,
        "EMAIL_TAKEN",
      );
    }

    const existingUsername = await userRepo.findByUsername(input.username);
    if (existingUsername) {
      throw new DomainError(
        "Ese nombre de usuario ya está en uso",
        409,
        "USERNAME_TAKEN",
      );
    }

    const passwordHash = await hashPassword(input.password);

    const user = await userRepo.create({
      roleId: DEFAULT_STUDENT_ROLE_ID,
      username: input.username,
      email: input.email,
      passwordHash,
      fullName: input.fullName,
    });

    const token = signToken({
      sub: user.id,
      email: user.email,
      role: user.role,
    });

    return { user, token };
  };
}
