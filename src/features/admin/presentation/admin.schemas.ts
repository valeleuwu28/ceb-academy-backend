import { z } from "zod";

export const idParamSchema = z.object({
  id: z.coerce.number().int().positive(),
});

export const courseIdParamSchema = z.object({
  courseId: z.coerce.number().int().positive(),
});

export const moduleIdParamSchema = z.object({
  moduleId: z.coerce.number().int().positive(),
});

export const lessonIdParamSchema = z.object({
  lessonId: z.coerce.number().int().positive(),
});

export const createCourseSchema = z.object({
  title: z.string().min(3).max(255),
  slug: z.string().min(3).max(255).optional(),
  description: z.string().optional(),
  shortDescription: z.string().max(500).optional(),
  imageUrl: z.string().max(500).optional(),
  status: z.enum(["DRAFT", "PUBLISHED", "ARCHIVED"]).optional(),
  sectionId: z.coerce.number().int().positive(),
});

export const updateCourseSchema = createCourseSchema.partial();

export const createModuleSchema = z.object({
  title: z.string().min(2).max(255),
  description: z.string().optional(),
  passingScore: z.coerce.number().min(0).max(100).optional(),
});

export const updateModuleSchema = createModuleSchema.partial();

export const reorderModulesSchema = z.object({
  orderedIds: z.array(z.coerce.number().int().positive()),
});

export const createLessonSchema = z.object({
  title: z.string().min(2).max(255),
  description: z.string().optional(),
  estimatedMinutes: z.coerce.number().int().positive().optional(),
});

export const updateLessonSchema = createLessonSchema.partial();

export const createQuizSchema = z.object({
  title: z.string().min(2).max(255),
  description: z.string().optional(),
  passingScore: z.coerce.number().min(0).max(100).optional(),
});
export const blockIdParamSchema = z.object({
  blockId: z.coerce.number().int().positive(),
});

export const createBlockSchema = z.object({
  blockType: z.enum([
    "TEXT",
    "IMAGE",
    "VIDEO",
    "AUDIO",
    "PDF",
    "FLASHCARD",
    "TABS",
  ]),
  orderNumber: z.coerce.number().int().positive().optional(),
});

export const reorderBlocksSchema = z.object({
  orderedIds: z.array(z.coerce.number().int().positive()),
});

export const updateTextBlockSchema = z.object({
  title: z.string().max(255).optional().nullable(),
  body: z.string().min(1, "El contenido no puede estar vacío"),
  locale: z.string().max(10).optional(),
});

export const updateMediaBlockSchema = z.object({
  mediaType: z.enum(["IMAGE", "VIDEO", "AUDIO", "PDF"]),
  title: z.string().max(255).optional().nullable(),
  description: z.string().optional().nullable(),
  fileUrl: z.string().min(1, "La URL es obligatoria").max(500),
  mimeType: z.string().max(100).optional().nullable(),
  thumbnailUrl: z.string().max(500).optional().nullable(),
  durationSeconds: z.coerce.number().int().positive().optional().nullable(),
});

export const updateFlashcardsBlockSchema = z.object({
  title: z.string().max(255).optional().nullable(),
  items: z
    .array(
      z.object({
        frontText: z.string().min(1).max(500),
        backText: z.string().min(1).max(1000),
      }),
    )
    .min(1, "Al menos una tarjeta"),
});

export const updateTabsBlockSchema = z.object({
  title: z.string().max(255).optional().nullable(),
  items: z
    .array(
      z.object({
        tabTitle: z.string().min(1).max(100),
        tabContent: z.string().min(1).max(5000),
      }),
    )
    .min(1, "Al menos una pestaña"),
});
export const quizIdParamSchema = z.object({
  quizId: z.coerce.number().int().positive(),
});

export const questionIdParamSchema = z.object({
  questionId: z.coerce.number().int().positive(),
});

export const optionIdParamSchema = z.object({
  optionId: z.coerce.number().int().positive(),
});

export const updateQuizSchema = z.object({
  title: z.string().min(1).max(255).optional(),
  description: z.string().optional().nullable(),
  passingScore: z.coerce.number().min(0).max(100).optional(),
  maxAttempts: z.coerce.number().int().positive().nullable().optional(),
  shuffleQuestions: z.boolean().optional(),
});

export const createQuestionSchema = z.object({
  questionText: z.string().min(1).max(2000),
  questionType: z.enum(["MULTIPLE_CHOICE", "TRUE_FALSE", "MULTIPLE_SELECT"]),
  points: z.coerce.number().positive().optional(),
  explanation: z.string().optional(),
});

export const updateQuestionSchema = createQuestionSchema.partial();

export const reorderQuestionsSchema = z.object({
  orderedIds: z.array(z.coerce.number().int().positive()),
});

export const createOptionSchema = z.object({
  optionText: z.string().min(1).max(1000),
  isCorrect: z.boolean().optional(),
});

export const updateOptionSchema = z.object({
  optionText: z.string().min(1).max(1000).optional(),
  isCorrect: z.boolean().optional(),
});
