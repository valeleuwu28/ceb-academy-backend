import { Router } from "express";
import { adminController } from "./admin.controller.js";
import { authMiddleware } from "@shared/middleware/auth.middleware.js";
import { requireRole } from "@shared/middleware/role.middleware.js";
import { upload } from "@shared/middleware/upload.middleware.js";
import { uploadController } from "./upload.controller.js";
export const adminRouter = Router();

adminRouter.use(authMiddleware);
adminRouter.use(requireRole("admin"));

// Stats
adminRouter.get("/stats", adminController.stats);

// Cursos
adminRouter.get("/courses", adminController.listCourses);
adminRouter.post("/courses", adminController.createCourse);
adminRouter.get("/courses/:courseId", adminController.courseDetail);
adminRouter.put("/courses/:courseId", adminController.updateCourse);
adminRouter.delete("/courses/:courseId", adminController.deleteCourse);
adminRouter.post("/courses/:courseId/publish", adminController.publishCourse);

// Módulos
adminRouter.post("/courses/:courseId/modules", adminController.createModule);
adminRouter.put(
  "/courses/:courseId/modules/reorder",
  adminController.reorderModules,
);
adminRouter.get("/modules/:moduleId", adminController.moduleDetail);
adminRouter.put("/modules/:moduleId", adminController.updateModule);
adminRouter.delete("/modules/:moduleId", adminController.deleteModule);

// Lecciones
adminRouter.post("/modules/:moduleId/lessons", adminController.createLesson);
adminRouter.get("/lessons/:lessonId", adminController.lessonDetail);
adminRouter.put("/lessons/:lessonId", adminController.updateLesson);
adminRouter.delete("/lessons/:lessonId", adminController.deleteLesson);

// Quiz
adminRouter.post("/modules/:moduleId/quiz", adminController.createQuiz);
adminRouter.delete("/quizzes/:id", adminController.deleteQuiz);
// Content blocks
adminRouter.get("/lessons/:lessonId/blocks", adminController.lessonBlocks);
adminRouter.post("/lessons/:lessonId/blocks", adminController.createBlock);
adminRouter.put(
  "/lessons/:lessonId/blocks/reorder",
  adminController.reorderBlocks,
);
adminRouter.delete("/blocks/:blockId", adminController.deleteBlock);
adminRouter.put("/blocks/:blockId/text", adminController.updateTextBlock);
adminRouter.put("/blocks/:blockId/media", adminController.updateMediaBlock);
adminRouter.put(
  "/blocks/:blockId/flashcards",
  adminController.updateFlashcardsBlock,
);
adminRouter.put("/blocks/:blockId/tabs", adminController.updateTabsBlock);

// Quiz admin
adminRouter.get("/modules/:moduleId/quiz", adminController.quizByModule);
adminRouter.put("/quizzes/:quizId", adminController.updateQuiz);

// Preguntas
adminRouter.post("/quizzes/:quizId/questions", adminController.createQuestion);
adminRouter.put(
  "/quizzes/:quizId/questions/reorder",
  adminController.reorderQuestions,
);
adminRouter.put("/questions/:questionId", adminController.updateQuestion);
adminRouter.delete("/questions/:questionId", adminController.deleteQuestion);

// Opciones
adminRouter.post(
  "/questions/:questionId/options",
  adminController.createOption,
);
adminRouter.put("/options/:optionId", adminController.updateOption);
adminRouter.delete("/options/:optionId", adminController.deleteOption);
adminRouter.post("/upload", upload.single("file"), uploadController.single);
adminRouter.get("/stats", adminController.stats);
adminRouter.get("/my-sections", adminController.mySections); // <-- NUEVA RUTA
adminRouter.get("/courses", adminController.listCourses);
