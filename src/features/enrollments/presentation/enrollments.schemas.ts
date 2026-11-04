import { z } from "zod";

export const enrollSchema = z.object({
  courseId: z
    .union([z.string(), z.number()])
    .transform((v) => Number(v))
    .refine((v) => Number.isInteger(v) && v > 0, {
      message: "courseId debe ser un entero positivo",
    }),
});
