import type { Request, Response } from "express";
import { asyncHandler } from "@shared/utils/asyncHandler.js";
import { makeMarkLessonComplete } from "../application/MarkLessonComplete.js";
import { makeMarkModuleComplete } from "../application/MarkModuleComplete.js";
import { PostgresEnrollmentRepository } from "@features/enrollments/infrastructure/PostgresEnrollmentRepository.js";
import { PostgresProgressRepository } from "../infrastructure/PostgresProgressRepository.js";
import {
  lessonIdParamSchema,
  moduleIdParamSchema,
  markModuleBodySchema,
} from "./progress.schemas.js";
import { AuthError } from "@core/domain/errors/AuthError.js";
import { makeGetLessonProgressByCourse } from "../application/GetLessonProgressByCourse.js";
import { courseIdParamSchema } from "./progress.schemas.js";
import { makeGetModuleProgressByCourse } from "../application/GetModuleProgressByCourse.js";

const enrollmentRepo = new PostgresEnrollmentRepository();
const progressRepo = new PostgresProgressRepository();

const markLessonComplete = makeMarkLessonComplete(enrollmentRepo, progressRepo);
const markModuleComplete = makeMarkModuleComplete(enrollmentRepo, progressRepo);
const getLessonProgressByCourse = makeGetLessonProgressByCourse(
  enrollmentRepo,
  progressRepo,
);
const getModuleProgressByCourse = makeGetModuleProgressByCourse(
  enrollmentRepo,
  progressRepo,
);
export const progressController = {
  completeLesson: asyncHandler(async (req: Request, res: Response) => {
    if (!req.user) throw new AuthError("No autenticado");
    const { lessonId } = lessonIdParamSchema.parse(req.params);
    const lessonProgress = await markLessonComplete({
      userId: req.user.sub,
      lessonId,
    });

    res.json({ lessonProgress });
  }),
  lessonProgressByCourse: asyncHandler(async (req, res) => {
    if (!req.user) throw new AuthError("No autenticado");
    const { courseId } = courseIdParamSchema.parse(req.params);
    const lessons = await getLessonProgressByCourse(req.user.sub, courseId);
    res.json({ lessons });
  }),
  moduleProgressByCourse: asyncHandler(async (req, res) => {
    if (!req.user) throw new AuthError("No autenticado");
    const { courseId } = courseIdParamSchema.parse(req.params);
    const modules = await getModuleProgressByCourse(req.user.sub, courseId);
    res.json({ modules });
  }),

  completeModule: asyncHandler(async (req: Request, res: Response) => {
    if (!req.user) throw new AuthError("No autenticado");
    const { moduleId } = moduleIdParamSchema.parse(req.params);
    const { score } = markModuleBodySchema.parse(req.body);
    const moduleProgress = await markModuleComplete({
      userId: req.user.sub,
      moduleId,
      score,
    });
    res.json({ moduleProgress });
  }),
};
