import type { RequestHandler } from "express";
import type { UserRole } from "@core/domain/entities/User.js";
import { AuthError } from "@core/domain/errors/AuthError.js";

export function requireRole(...allowed: UserRole[]): RequestHandler {
  return (req, _res, next) => {
    if (!req.user) {
      return next(new AuthError("No autenticado", "NOT_AUTHENTICATED"));
    }
    if (!allowed.includes(req.user.role)) {
      return next(
        new AuthError("No tienes permisos para esta acción", "FORBIDDEN"),
      );
    }
    next();
  };
}
