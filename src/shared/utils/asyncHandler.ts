import type { Request, Response, NextFunction, RequestHandler } from "express";

/**
 * Envuelve un handler async para que los errores lleguen al
 * middleware de errores sin tener que usar try/catch en cada uno.
 */
export function asyncHandler(
  fn: (req: Request, res: Response, next: NextFunction) => Promise<unknown>,
): RequestHandler {
  return (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
}
