import { Router } from "express";
import { lessonsController } from "./lessons.controller.js";

export const lessonsRouter = Router();

lessonsRouter.get("/:lessonId", lessonsController.detail);
