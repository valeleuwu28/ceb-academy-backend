import type {
  AdminQuizRepository,
  CreateOptionInput,
  UpdateOptionInput,
} from "@core/ports/AdminQuizRepository.js";

export function makeCreateOption(repo: AdminQuizRepository) {
  return async (input: CreateOptionInput) => repo.createOption(input);
}

export function makeUpdateOption(repo: AdminQuizRepository) {
  return async (input: UpdateOptionInput) => repo.updateOption(input);
}

export function makeDeleteOption(repo: AdminQuizRepository) {
  return async (optionId: number) => repo.deleteOption(optionId);
}
