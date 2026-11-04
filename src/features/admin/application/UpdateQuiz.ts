import type {
  AdminQuizRepository,
  UpdateQuizInput,
} from "@core/ports/AdminQuizRepository.js";

export function makeUpdateQuiz(repo: AdminQuizRepository) {
  return async (input: UpdateQuizInput) => repo.updateQuiz(input);
}
