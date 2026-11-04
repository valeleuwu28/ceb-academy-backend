import type {
  ContentBlockRepository,
  CreateBlockInput,
} from "@core/ports/ContentBlockRepository.js";

export function makeCreateContentBlock(repo: ContentBlockRepository) {
  return async (input: CreateBlockInput) => repo.create(input);
}
