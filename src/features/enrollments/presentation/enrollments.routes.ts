import { Router } from "express";
import { enrollmentsController } from "./enrollments.controller.js";
import { authMiddleware } from "@shared/middleware/auth.middleware.js";

export const enrollmentsRouter = Router();

enrollmentsRouter.use(authMiddleware);

enrollmentsRouter.get("/me", enrollmentsController.myEnrollments);
enrollmentsRouter.post("/", enrollmentsController.enroll);
