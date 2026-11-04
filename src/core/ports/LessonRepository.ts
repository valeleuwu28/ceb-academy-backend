import type { LessonWithContext } from "@core/domain/entities/Lesson.js";

export interface LessonRepository {
  findById(id: number): Promise<LessonWithContext | null>;
}
