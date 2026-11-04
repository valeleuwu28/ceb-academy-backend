import type { User, UserWithPassword } from "@core/domain/entities/User.js";

export interface CreateUserInput {
  roleId: number;
  username: string;
  email: string;
  passwordHash: string;
  fullName?: string;
}

export interface UserRepository {
  findById(id: number): Promise<User | null>;
  findByEmail(email: string): Promise<UserWithPassword | null>;
  findByUsername(username: string): Promise<User | null>;
  findByEmailOrUsername(identifier: string): Promise<UserWithPassword | null>;
  create(input: CreateUserInput): Promise<User>;
  updateLastLogin(userId: number): Promise<void>;
}
