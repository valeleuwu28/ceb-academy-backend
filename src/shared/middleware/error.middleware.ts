import type { ErrorRequestHandler } from "express";
import { ZodError } from "zod";
import { DomainError } from "@core/domain/errors/DomainError.js";
import { env } from "@shared/config/env.js";

export const errorMiddleware: ErrorRequestHandler = (err, _req, res, _next) => {
  // Zod
  if (err instanceof ZodError) {
    res.status(400).json({
      error: "VALIDATION_ERROR",
      message: "Datos inválidos",
      details: err.flatten().fieldErrors,
    });
    return;
  }

  // Errores de dominio
  if (err instanceof DomainError) {
    res.status(err.statusCode).json({
      error: err.code ?? "DOMAIN_ERROR",
      message: err.message,
    });
    return;
  }

  // Error desconocido
  console.error("💥 Unhandled error:", err);
  res.status(500).json({
    error: "INTERNAL_SERVER_ERROR",
    message:
      env.NODE_ENV === "development"
        ? (err as Error).message
        : "Ocurrió un error inesperado",
  });
};
