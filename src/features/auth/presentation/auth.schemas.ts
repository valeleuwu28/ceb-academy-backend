import { z } from "zod";

export const registerSchema = z.object({
  username: z
    .string()
    .min(3, "Mínimo 3 caracteres")
    .max(50, "Máximo 50 caracteres")
    .regex(/^[a-zA-Z0-9_.-]+$/, "Solo letras, números, _ . -"),
  email: z.string().email("Correo inválido").max(255),
  password: z
    .string()
    .min(8, "Mínimo 8 caracteres")
    .max(100, "Máximo 100 caracteres"),
  fullName: z.string().min(2).max(150).optional(),
});

export const loginSchema = z.object({
  identifier: z.string().min(1, "Ingresa tu correo o usuario"),
  password: z.string().min(1, "Ingresa tu contraseña"),
});

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
