import { z } from "zod";

export const lessonIdParamSchema = z.object({
  lessonId: z.coerce.number().int().positive(),
});

export const moduleIdParamSchema = z.object({
  moduleId: z.coerce.number().int().positive(),
});

export const markModuleBodySchema = z.object({
  score: z.coerce.number().min(0).max(100),
});
export const courseIdParamSchema = z.object({
  courseId: z.coerce.number().int().positive(),
});
