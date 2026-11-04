import type { Request, Response } from "express";
import { asyncHandler } from "@shared/utils/asyncHandler.js";
import { makeStartQuiz } from "../application/StartQuiz.js";
import { makeSubmitQuiz } from "../application/SubmitQuiz.js";
import { PostgresQuizRepository } from "../infrastructure/PostgresQuizRepository.js";
import { PostgresEnrollmentRepository } from "@features/enrollments/infrastructure/PostgresEnrollmentRepository.js";
import { PostgresProgressRepository } from "@features/progress/infrastructure/PostgresProgressRepository.js";
import { moduleIdParamSchema, submitQuizSchema } from "./quizzes.schemas.js";
import { AuthError } from "@core/domain/errors/AuthError.js";

const quizRepo = new PostgresQuizRepository();
const enrollmentRepo = new PostgresEnrollmentRepository();
const progressRepo = new PostgresProgressRepository();

const startQuiz = makeStartQuiz(quizRepo, enrollmentRepo, progressRepo);
const submitQuiz = makeSubmitQuiz(quizRepo, enrollmentRepo, progressRepo);

export const quizzesController = {
  start: asyncHandler(async (req: Request, res: Response) => {
    if (!req.user) throw new AuthError("No autenticado");
    const { moduleId } = moduleIdParamSchema.parse(req.params);
    const quiz = await startQuiz(req.user.sub, moduleId);
    res.json({ quiz });
  }),

  submit: asyncHandler(async (req: Request, res: Response) => {
    if (!req.user) throw new AuthError("No autenticado");
    const { moduleId } = moduleIdParamSchema.parse(req.params);
    const { answers } = submitQuizSchema.parse(req.body);

    const result = await submitQuiz({
      userId: req.user.sub,
      moduleId,
      answers,
    });

    res.json({ result });
  }),
};
