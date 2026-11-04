import type {
  AdminQuizRepository,
  CreateQuestionInput,
  UpdateQuestionInput,
} from "@core/ports/AdminQuizRepository.js";

export function makeCreateQuestion(repo: AdminQuizRepository) {
  return async (input: CreateQuestionInput) => repo.createQuestion(input);
}

export function makeUpdateQuestion(repo: AdminQuizRepository) {
  return async (input: UpdateQuestionInput) => repo.updateQuestion(input);
}

export function makeDeleteQuestion(repo: AdminQuizRepository) {
  return async (questionId: number) => repo.deleteQuestion(questionId);
}

export function makeReorderQuestions(repo: AdminQuizRepository) {
  return async (quizId: number, orderedIds: number[]) =>
    repo.reorderQuestions(quizId, orderedIds);
}
