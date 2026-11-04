import { Router } from "express";
import { progressController } from "./progress.controller.js";
import { authMiddleware } from "@shared/middleware/auth.middleware.js";

export const progressRouter = Router();

progressRouter.use(authMiddleware);

progressRouter.post(
  "/lessons/:lessonId/complete",
  progressController.completeLesson,
);
progressRouter.post(
  "/modules/:moduleId/complete",
  progressController.completeModule,
);
progressRouter.get(
  "/courses/:courseId/lessons",
  progressController.lessonProgressByCourse,
);
progressRouter.get(
  "/courses/:courseId/modules",
  progressController.moduleProgressByCourse,
);
