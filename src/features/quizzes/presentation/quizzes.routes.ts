import { Router } from "express";
import { quizzesController } from "./quizzes.controller.js";
import { authMiddleware } from "@shared/middleware/auth.middleware.js";

export const quizzesRouter = Router();

quizzesRouter.use(authMiddleware);

quizzesRouter.get("/modules/:moduleId", quizzesController.start);
quizzesRouter.post("/modules/:moduleId/submit", quizzesController.submit);
