import { z } from "zod";

export const lessonIdParamSchema = z.object({
  lessonId: z.coerce.number().int().positive(),
});
