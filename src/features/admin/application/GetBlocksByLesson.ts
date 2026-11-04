import type { ContentBlockRepository } from "@core/ports/ContentBlockRepository.js";

export function makeGetBlocksByLesson(repo: ContentBlockRepository) {
  return async (lessonId: number) => repo.findByLesson(lessonId);
}
