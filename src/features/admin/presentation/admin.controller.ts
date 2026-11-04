import type { Request, Response } from "express";
import { asyncHandler } from "@shared/utils/asyncHandler.js";
import { AuthError } from "@core/domain/errors/AuthError.js";

import { makeGetAdminStats } from "../application/GetAdminStats.js";
import { makeGetAdminCourses } from "../application/GetAdminCourses.js";
import { makeCreateCourse } from "../application/CreateCourse.js";
import { makeUpdateCourse } from "../application/UpdateCourse.js";
import { makeDeleteCourse } from "../application/DeleteCourse.js";
import { makePublishCourse } from "../application/PublishCourse.js";
import { makeGetAdminCourseDetail } from "../application/GetAdminCourseDetail.js";

import { makeCreateModule } from "../application/CreateModule.js";
import { makeUpdateModule } from "../application/UpdateModule.js";
import { makeDeleteModule } from "../application/DeleteModule.js";
import { makeReorderModules } from "../application/ReorderModules.js";
import { makeGetModuleDetail } from "../application/GetModuleDetail.js";

import { makeCreateLesson } from "../application/CreateLesson.js";
import { makeUpdateLesson } from "../application/UpdateLesson.js";
import { makeDeleteLesson } from "../application/DeleteLesson.js";
import { makeGetLessonDetail } from "../application/GetLessonDetail.js";

import { makeCreateQuizForModule } from "../application/CreateQuizForModule.js";
import { makeDeleteQuiz } from "../application/DeleteQuiz.js";

import { PostgresAdminRepository } from "../infrastructure/PostgresAdminRepository.js";

import {
  idParamSchema,
  courseIdParamSchema,
  moduleIdParamSchema,
  lessonIdParamSchema,
  createCourseSchema,
  updateCourseSchema,
  createModuleSchema,
  updateModuleSchema,
  reorderModulesSchema,
  createLessonSchema,
  updateLessonSchema,
  createQuizSchema,
} from "./admin.schemas.js";
import { PostgresContentBlockRepository } from "../infrastructure/PostgresContentBlockRepository.js";
import { makeGetBlocksByLesson } from "../application/GetBlocksByLesson.js";
import { makeCreateContentBlock } from "../application/CreateContentBlock.js";
import { makeDeleteContentBlock } from "../application/DeleteContentBlock.js";
import { makeReorderContentBlocks } from "../application/ReorderContentBlocks.js";
import {
  makeUpdateTextBlock,
  makeUpdateMediaBlock,
  makeUpdateFlashcardsBlock,
  makeUpdateTabsBlock,
} from "../application/UpdateContentBlock.js";

import {
  blockIdParamSchema,
  createBlockSchema,
  reorderBlocksSchema,
  updateTextBlockSchema,
  updateMediaBlockSchema,
  updateFlashcardsBlockSchema,
  updateTabsBlockSchema,
} from "./admin.schemas.js";
import { PostgresAdminQuizRepository } from "../infrastructure/PostgresAdminQuizRepository.js";
import { makeGetAdminQuizByModule } from "../application/GetAdminQuizByModule.js";
import { makeUpdateQuiz } from "../application/UpdateQuiz.js";
import {
  makeCreateQuestion,
  makeUpdateQuestion,
  makeDeleteQuestion,
  makeReorderQuestions,
} from "../application/ManageQuestions.js";
import {
  makeCreateOption,
  makeUpdateOption,
  makeDeleteOption,
} from "../application/ManageOptions.js";

import {
  quizIdParamSchema,
  questionIdParamSchema,
  optionIdParamSchema,
  updateQuizSchema,
  createQuestionSchema,
  updateQuestionSchema,
  reorderQuestionsSchema,
  createOptionSchema,
  updateOptionSchema,
} from "./admin.schemas.js";
import { makeGetMySections } from "../application/GetMySections.js";

const adminRepo = new PostgresAdminRepository();
const getMySections = makeGetMySections(adminRepo);
const getAdminStats = makeGetAdminStats(adminRepo);
const getAdminCourses = makeGetAdminCourses(adminRepo);
const createCourse = makeCreateCourse();
const updateCourse = makeUpdateCourse();
const deleteCourse = makeDeleteCourse();
const publishCourse = makePublishCourse();
const getAdminCourseDetail = makeGetAdminCourseDetail();

const createModule = makeCreateModule();
const updateModule = makeUpdateModule();
const deleteModule = makeDeleteModule();
const reorderModules = makeReorderModules();
const getModuleDetail = makeGetModuleDetail();

const createLesson = makeCreateLesson();
const updateLesson = makeUpdateLesson();
const deleteLesson = makeDeleteLesson();
const getLessonDetail = makeGetLessonDetail();

const createQuizForModule = makeCreateQuizForModule();
const deleteQuiz = makeDeleteQuiz();
const blockRepo = new PostgresContentBlockRepository();
const getBlocks = makeGetBlocksByLesson(blockRepo);
const createBlock = makeCreateContentBlock(blockRepo);
const deleteBlock = makeDeleteContentBlock(blockRepo);
const reorderBlocks = makeReorderContentBlocks(blockRepo);
const updateTextBlock = makeUpdateTextBlock(blockRepo);
const updateMediaBlock = makeUpdateMediaBlock(blockRepo);
const updateFlashcardsBlock = makeUpdateFlashcardsBlock(blockRepo);
const updateTabsBlock = makeUpdateTabsBlock(blockRepo);
const adminQuizRepo = new PostgresAdminQuizRepository();
const getAdminQuiz = makeGetAdminQuizByModule(adminQuizRepo);
const updateQuiz = makeUpdateQuiz(adminQuizRepo);
const createQuestion = makeCreateQuestion(adminQuizRepo);
const updateQuestion = makeUpdateQuestion(adminQuizRepo);
const deleteQuestion = makeDeleteQuestion(adminQuizRepo);
const reorderQuestions = makeReorderQuestions(adminQuizRepo);
const createOption = makeCreateOption(adminQuizRepo);
const updateOption = makeUpdateOption(adminQuizRepo);
const deleteOption = makeDeleteOption(adminQuizRepo);

function requireAdmin(req: Request) {
  if (!req.user) throw new AuthError("No autenticado");
  return req.user;
}

export const adminController = {
  // ============ STATS ============
  stats: asyncHandler(async (req: Request, res: Response) => {
    if (!req.user) throw new AuthError("No autenticado");
    const userId = Number(req.user.sub);

    // ✅ Ahora le pasamos el userId
    res.json({ stats: await getAdminStats(userId) });
  }),

  courseDetail: asyncHandler(async (req, res) => {
    const { courseId } = courseIdParamSchema.parse(req.params);
    res.json({ course: await getAdminCourseDetail(courseId) });
  }),

  mySections: asyncHandler(async (req: Request, res: Response) => {
    if (!req.user) throw new AuthError("No autenticado");

    const userId = Number(req.user.sub);
    if (isNaN(userId)) {
      throw new AuthError("Token inválido");
    }

    const sections = await getMySections(userId);
    res.json({ sections });
  }),

  listCourses: asyncHandler(async (req, res) => {
    if (!req.user) throw new AuthError("No autenticado");

    // Asegurar que sea un número
    const userId = Number(req.user.sub);
    if (isNaN(userId)) {
      throw new AuthError("Token inválido");
    }
    const courses = await getAdminCourses(userId);
    res.json({ courses });
  }),

  createCourse: asyncHandler(async (req, res) => {
    if (!req.user) throw new AuthError("No autenticado");
    const input = createCourseSchema.parse(req.body);
    const result = await createCourse({ ...input, createdBy: req.user.sub });
    res.status(201).json(result);
  }),

  updateCourse: asyncHandler(async (req, res) => {
    const { courseId } = courseIdParamSchema.parse(req.params);
    const input = updateCourseSchema.parse(req.body);
    await updateCourse({ courseId, ...input });
    res.json({ ok: true });
  }),

  deleteCourse: asyncHandler(async (req, res) => {
    const { courseId } = courseIdParamSchema.parse(req.params);
    await deleteCourse(courseId);
    res.json({ ok: true });
  }),

  publishCourse: asyncHandler(async (req, res) => {
    const { courseId } = courseIdParamSchema.parse(req.params);
    await publishCourse(courseId);
    res.json({ ok: true });
  }),

  // ============ MÓDULOS ============
  createModule: asyncHandler(async (req, res) => {
    const { courseId } = courseIdParamSchema.parse(req.params);
    const input = createModuleSchema.parse(req.body);
    const result = await createModule({ courseId, ...input });
    res.status(201).json(result);
  }),

  moduleDetail: asyncHandler(async (req, res) => {
    const { moduleId } = moduleIdParamSchema.parse(req.params);
    res.json({ module: await getModuleDetail(moduleId) });
  }),

  updateModule: asyncHandler(async (req, res) => {
    const { moduleId } = moduleIdParamSchema.parse(req.params);
    const input = updateModuleSchema.parse(req.body);
    await updateModule({ moduleId, ...input });
    res.json({ ok: true });
  }),

  deleteModule: asyncHandler(async (req, res) => {
    const { moduleId } = moduleIdParamSchema.parse(req.params);
    await deleteModule(moduleId);
    res.json({ ok: true });
  }),

  reorderModules: asyncHandler(async (req, res) => {
    const { courseId } = courseIdParamSchema.parse(req.params);
    const { orderedIds } = reorderModulesSchema.parse(req.body);
    await reorderModules({ courseId, orderedIds });
    res.json({ ok: true });
  }),

  // ============ LECCIONES ============
  createLesson: asyncHandler(async (req, res) => {
    const { moduleId } = moduleIdParamSchema.parse(req.params);
    const input = createLessonSchema.parse(req.body);
    const result = await createLesson({ moduleId, ...input });
    res.status(201).json(result);
  }),

  lessonDetail: asyncHandler(async (req, res) => {
    const { lessonId } = lessonIdParamSchema.parse(req.params);
    res.json({ lesson: await getLessonDetail(lessonId) });
  }),

  updateLesson: asyncHandler(async (req, res) => {
    const { lessonId } = lessonIdParamSchema.parse(req.params);
    const input = updateLessonSchema.parse(req.body);
    await updateLesson({ lessonId, ...input });
    res.json({ ok: true });
  }),

  deleteLesson: asyncHandler(async (req, res) => {
    const { lessonId } = lessonIdParamSchema.parse(req.params);
    await deleteLesson(lessonId);
    res.json({ ok: true });
  }),

  // ============ QUIZ ============
  createQuiz: asyncHandler(async (req, res) => {
    const { moduleId } = moduleIdParamSchema.parse(req.params);
    const input = createQuizSchema.parse(req.body);
    const result = await createQuizForModule({ moduleId, ...input });
    res.status(201).json(result);
  }),

  deleteQuiz: asyncHandler(async (req, res) => {
    const { id } = idParamSchema.parse(req.params);
    await deleteQuiz(id);
    res.json({ ok: true });
  }),
  lessonBlocks: asyncHandler(async (req, res) => {
    const { lessonId } = lessonIdParamSchema.parse(req.params);
    res.json({ blocks: await getBlocks(lessonId) });
  }),

  createBlock: asyncHandler(async (req, res) => {
    const { lessonId } = lessonIdParamSchema.parse(req.params);
    const input = createBlockSchema.parse(req.body);
    const result = await createBlock({ lessonId, ...input });
    res.status(201).json(result);
  }),

  deleteBlock: asyncHandler(async (req, res) => {
    const { blockId } = blockIdParamSchema.parse(req.params);
    await deleteBlock(blockId);
    res.json({ ok: true });
  }),

  reorderBlocks: asyncHandler(async (req, res) => {
    const { lessonId } = lessonIdParamSchema.parse(req.params);
    const { orderedIds } = reorderBlocksSchema.parse(req.body);
    await reorderBlocks(lessonId, orderedIds);
    res.json({ ok: true });
  }),

  updateTextBlock: asyncHandler(async (req, res) => {
    const { blockId } = blockIdParamSchema.parse(req.params);
    const input = updateTextBlockSchema.parse(req.body);
    await updateTextBlock({
      blockId,
      body: input.body,
      title: input.title ?? undefined,
      locale: input.locale,
    });
    res.json({ ok: true });
  }),

  updateMediaBlock: asyncHandler(async (req, res) => {
    const { blockId } = blockIdParamSchema.parse(req.params);
    const input = updateMediaBlockSchema.parse(req.body);
    await updateMediaBlock({
      blockId,
      ...input,
      title: input.title ?? undefined,
      description: input.description ?? undefined,
      mimeType: input.mimeType ?? undefined,
      thumbnailUrl: input.thumbnailUrl ?? undefined,
      durationSeconds: input.durationSeconds ?? undefined,
    });
    res.json({ ok: true });
  }),

  updateFlashcardsBlock: asyncHandler(async (req, res) => {
    const { blockId } = blockIdParamSchema.parse(req.params);
    const input = updateFlashcardsBlockSchema.parse(req.body);
    await updateFlashcardsBlock({
      blockId,
      ...input,
      title: input.title ?? undefined,
    });
    res.json({ ok: true });
  }),

  updateTabsBlock: asyncHandler(async (req, res) => {
    const { blockId } = blockIdParamSchema.parse(req.params);
    const input = updateTabsBlockSchema.parse(req.body);
    await updateTabsBlock({
      blockId,
      ...input,
      title: input.title ?? undefined,
    });
    res.json({ ok: true });
  }),
  quizByModule: asyncHandler(async (req, res) => {
    const { moduleId } = moduleIdParamSchema.parse(req.params);
    const quiz = await getAdminQuiz(moduleId);
    if (!quiz) {
      res
        .status(404)
        .json({ error: "NOT_FOUND", message: "Este módulo no tiene quiz" });
      return;
    }
    res.json({ quiz });
  }),

  updateQuiz: asyncHandler(async (req, res) => {
    const { quizId } = quizIdParamSchema.parse(req.params);
    const input = updateQuizSchema.parse(req.body);
    await updateQuiz({
      quizId,
      ...input,
      description: input.description ?? undefined,
      maxAttempts: input.maxAttempts ?? undefined,
    });
    res.json({ ok: true });
  }),

  createQuestion: asyncHandler(async (req, res) => {
    const { quizId } = quizIdParamSchema.parse(req.params);
    const input = createQuestionSchema.parse(req.body);
    const result = await createQuestion({ quizId, ...input });
    res.status(201).json(result);
  }),

  updateQuestion: asyncHandler(async (req, res) => {
    const { questionId } = questionIdParamSchema.parse(req.params);
    const input = updateQuestionSchema.parse(req.body);
    await updateQuestion({ questionId, ...input });
    res.json({ ok: true });
  }),

  deleteQuestion: asyncHandler(async (req, res) => {
    const { questionId } = questionIdParamSchema.parse(req.params);
    await deleteQuestion(questionId);
    res.json({ ok: true });
  }),

  reorderQuestions: asyncHandler(async (req, res) => {
    const { quizId } = quizIdParamSchema.parse(req.params);
    const { orderedIds } = reorderQuestionsSchema.parse(req.body);
    await reorderQuestions(quizId, orderedIds);
    res.json({ ok: true });
  }),

  createOption: asyncHandler(async (req, res) => {
    const { questionId } = questionIdParamSchema.parse(req.params);
    const input = createOptionSchema.parse(req.body);
    const result = await createOption({ questionId, ...input });
    res.status(201).json(result);
  }),

  updateOption: asyncHandler(async (req, res) => {
    const { optionId } = optionIdParamSchema.parse(req.params);
    const input = updateOptionSchema.parse(req.body);
    await updateOption({ optionId, ...input });
    res.json({ ok: true });
  }),

  deleteOption: asyncHandler(async (req, res) => {
    const { optionId } = optionIdParamSchema.parse(req.params);
    await deleteOption(optionId);
    res.json({ ok: true });
  }),
};
