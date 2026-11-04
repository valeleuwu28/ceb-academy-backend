import { z } from "zod";

export const courseIdParamSchema = z.object({
  idOrSlug: z.string().min(1),
});
