import type { Request, Response } from "express";
import { asyncHandler } from "@shared/utils/asyncHandler.js";
import { makeGetLesson } from "../application/GetLesson.js";
import { PostgresLessonRepository } from "../infrastructure/PostgresLessonRepository.js";
import { lessonIdParamSchema } from "./lessons.schemas.js";

const lessonRepo = new PostgresLessonRepository();
const getLesson = makeGetLesson(lessonRepo);

export const lessonsController = {
  detail: asyncHandler(async (req: Request, res: Response) => {
    const { lessonId } = lessonIdParamSchema.parse(req.params);
    const lesson = await getLesson(lessonId);
    res.json({ lesson });
  }),
};
