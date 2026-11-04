import type { LessonRepository } from "@core/ports/LessonRepository.js";
import type { LessonWithContext } from "@core/domain/entities/Lesson.js";
import { NotFoundError } from "@core/domain/errors/NotFoundError.js";

export function makeGetLesson(lessonRepo: LessonRepository) {
  return async (lessonId: number): Promise<LessonWithContext> => {
    const lesson = await lessonRepo.findById(lessonId);
    if (!lesson) {
      throw new NotFoundError("Lección no encontrada");
    }
    return lesson;
  };
}
