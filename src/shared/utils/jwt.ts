import jwt from "jsonwebtoken";
import { env } from "@shared/config/env.js";
import type { UserRole } from "@core/domain/entities/User.js";

export interface JwtPayload {
  sub: number; // user id
  email: string;
  role: UserRole;
}

export function signToken(payload: JwtPayload): string {
  return jwt.sign(payload, env.JWT_SECRET, {
    expiresIn: env.JWT_EXPIRES_IN as jwt.SignOptions["expiresIn"],
  });
}

export function verifyToken(token: string): JwtPayload {
  return jwt.verify(token, env.JWT_SECRET) as unknown as JwtPayload;
}
