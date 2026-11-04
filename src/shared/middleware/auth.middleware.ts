import type { RequestHandler } from "express";
import { verifyToken } from "@shared/utils/jwt.js";
import { AuthError } from "@core/domain/errors/AuthError.js";

export const authMiddleware: RequestHandler = (req, _res, next) => {
  const header = req.headers.authorization;

  if (!header || !header.startsWith("Bearer ")) {
    return next(new AuthError("Token no proporcionado", "NO_TOKEN"));
  }

  const token = header.slice("Bearer ".length).trim();

  try {
    const payload = verifyToken(token);
    req.user = payload;
    next();
  } catch {
    next(new AuthError("Token inválido o expirado", "INVALID_TOKEN"));
  }
};
