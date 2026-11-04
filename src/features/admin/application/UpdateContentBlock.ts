import type {
  ContentBlockRepository,
  UpdateTextBlockInput,
  UpdateMediaBlockInput,
  UpdateFlashcardsBlockInput,
  UpdateTabsBlockInput,
} from "@core/ports/ContentBlockRepository.js";

export function makeUpdateTextBlock(repo: ContentBlockRepository) {
  return async (input: UpdateTextBlockInput) => repo.updateText(input);
}

export function makeUpdateMediaBlock(repo: ContentBlockRepository) {
  return async (input: UpdateMediaBlockInput) => repo.updateMedia(input);
}

export function makeUpdateFlashcardsBlock(repo: ContentBlockRepository) {
  return async (input: UpdateFlashcardsBlockInput) =>
    repo.updateFlashcards(input);
}

export function makeUpdateTabsBlock(repo: ContentBlockRepository) {
  return async (input: UpdateTabsBlockInput) => repo.updateTabs(input);
}
