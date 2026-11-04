import type { ContentBlockRepository } from "@core/ports/ContentBlockRepository.js";

export function makeReorderContentBlocks(repo: ContentBlockRepository) {
  return async (lessonId: number, orderedIds: number[]) =>
    repo.reorder(lessonId, orderedIds);
}
