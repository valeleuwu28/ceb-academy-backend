import { Router } from "express";
import { coursesController } from "./courses.controller.js";
import { authMiddleware } from "@shared/middleware/auth.middleware.js";

export const coursesRouter = Router();
coursesRouter.get("/sections", coursesController.sections);

coursesRouter.get("/", coursesController.list);
coursesRouter.get("/me/enrolled", authMiddleware, coursesController.myCourses);

coursesRouter.get("/:idOrSlug", coursesController.detail);
coursesRouter.get("/", coursesController.list);
coursesRouter.get("/:idOrSlug", coursesController.detail);
