import type { Request, Response } from "express";
import { asyncHandler } from "@shared/utils/asyncHandler.js";
import { makeGetCourses } from "../application/GetCourses.js";
import { makeGetCourse } from "../application/GetCourse.js";
import { PostgresCourseRepository } from "../infrastructure/PostgresCourseRepository.js";
import { courseIdParamSchema } from "./courses.schemas.js";
import { makeGetMyCourses } from "../application/GetMyCourses.js";
import { PostgresEnrollmentRepository } from "@features/enrollments/infrastructure/PostgresEnrollmentRepository.js";
import { AuthError } from "@core/domain/errors/AuthError.js";
import { makeGetSections } from "../application/GetSections.js";

const courseRepo = new PostgresCourseRepository();
const getCourses = makeGetCourses(courseRepo);
const getSections = makeGetSections();

const getCourse = makeGetCourse(courseRepo);
const enrollmentRepo = new PostgresEnrollmentRepository();
const getMyCourses = makeGetMyCourses(courseRepo, enrollmentRepo);

export const coursesController = {
  list: asyncHandler(async (_req: Request, res: Response) => {
    const courses = await getCourses();
    res.json({ courses });
  }),

  detail: asyncHandler(async (req: Request, res: Response) => {
    const { idOrSlug } = courseIdParamSchema.parse(req.params);
    const course = await getCourse(idOrSlug);
    res.json({ course });
  }),
  myCourses: asyncHandler(async (req, res) => {
    if (!req.user) throw new AuthError("No autenticado");
    const items = await getMyCourses(req.user.sub);
    res.json({ items });
  }),
  sections: asyncHandler(async (_req, res) => {
    const sections = await getSections();
    res.json({ sections });
  }),
};
