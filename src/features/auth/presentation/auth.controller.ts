import type { Request, Response } from "express";
import { asyncHandler } from "@shared/utils/asyncHandler.js";
import { registerSchema, loginSchema } from "./auth.schemas.js";
import { makeRegisterUser } from "../application/RegisterUser.js";
import { makeLoginUser } from "../application/LoginUser.js";
import { makeGetCurrentUser } from "../application/GetCurrentUser.js";
import { PostgresUserRepository } from "../infrastructure/PostgresUserRepository.js";
import { AuthError } from "@core/domain/errors/AuthError.js";

const userRepo = new PostgresUserRepository();
const registerUser = makeRegisterUser(userRepo);
const loginUser = makeLoginUser(userRepo);
const getCurrentUser = makeGetCurrentUser(userRepo);

export const authController = {
  register: asyncHandler(async (req: Request, res: Response) => {
    const input = registerSchema.parse(req.body);
    const result = await registerUser(input);
    res.status(201).json(result);
  }),

  login: asyncHandler(async (req: Request, res: Response) => {
    const input = loginSchema.parse(req.body);
    const result = await loginUser(input);
    res.json(result);
  }),

  me: asyncHandler(async (req: Request, res: Response) => {
    if (!req.user) {
      throw new AuthError("No autenticado", "NOT_AUTHENTICATED");
    }
    const user = await getCurrentUser(req.user.sub);
    res.json({ user });
  }),

  logout: asyncHandler(async (_req: Request, res: Response) => {
    // Con JWT stateless, el logout es del lado del cliente.
    // En el futuro podemos mantener una blacklist de tokens.
    res.json({ message: "Sesión cerrada correctamente" });
  }),
};
