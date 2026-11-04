import type { Request, Response } from "express";
import { asyncHandler } from "@shared/utils/asyncHandler.js";
import { makeEnrollInCourse } from "../application/EnrollInCourse.js";
import { makeGetMyEnrollments } from "../application/GetMyEnrollments.js";
import { PostgresEnrollmentRepository } from "../infrastructure/PostgresEnrollmentRepository.js";
import { enrollSchema } from "./enrollments.schemas.js";
import { AuthError } from "@core/domain/errors/AuthError.js";
import { ValidationError } from "@core/domain/errors/ValidationError.js";

const enrollmentRepo = new PostgresEnrollmentRepository();
const enrollInCourse = makeEnrollInCourse(enrollmentRepo);
const getMyEnrollments = makeGetMyEnrollments(enrollmentRepo);

export const enrollmentsController = {
  enroll: asyncHandler(async (req: Request, res: Response) => {
    if (!req.user) throw new AuthError("No autenticado");
    console.log("[Enroll] Body recibido:", req.body);
    console.log(
      "[Enroll] Tipo:",
      typeof req.body,
      "courseId:",
      typeof req.body?.courseId,
    );
    const parsed = enrollSchema.safeParse(req.body);
    if (!parsed.success) {
      console.error(
        "[Enroll] Zod error:",
        JSON.stringify(parsed.error, null, 2),
      );
      throw new ValidationError("Datos inválidos", parsed.error.flatten());
    }
    const enrollment = await enrollInCourse(req.user.sub, parsed.data.courseId);
    res.status(201).json({ enrollment });
  }),

  myEnrollments: asyncHandler(async (req: Request, res: Response) => {
    if (!req.user) throw new AuthError("No autenticado");
    const enrollments = await getMyEnrollments(req.user.sub);
    res.json({ enrollments });
  }),
};
