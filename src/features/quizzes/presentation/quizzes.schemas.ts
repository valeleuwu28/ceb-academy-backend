import { z } from "zod";

export const moduleIdParamSchema = z.object({
  moduleId: z.coerce.number().int().positive(),
});

export const submitQuizSchema = z.object({
  answers: z
    .array(
      z.object({
        questionId: z.coerce.number().int().positive(),
        selectedOptionId: z.coerce.number().int().positive().nullable(),
      }),
    )
    .min(1),
});
