import type { ContentBlockRepository } from "@core/ports/ContentBlockRepository.js";

export function makeDeleteContentBlock(repo: ContentBlockRepository) {
  return async (blockId: number) => repo.delete(blockId);
}
