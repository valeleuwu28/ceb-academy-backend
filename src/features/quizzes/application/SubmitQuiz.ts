import type { QuizRepository } from "@core/ports/QuizRepository.js";
import type { EnrollmentRepository } from "@core/ports/EnrollmentRepository.js";
import type { ProgressRepository } from "@core/ports/ProgressRepository.js";
import type { QuizResult } from "@core/domain/entities/Quiz.js";
import { DomainError } from "@core/domain/errors/DomainError.js";
import { NotFoundError } from "@core/domain/errors/NotFoundError.js";
import { query } from "@shared/config/db.js";

export interface SubmitQuizInput {
  userId: number;
  moduleId: number;
  answers: Array<{
    questionId: number;
    selectedOptionId: number | null;
  }>;
}

export function makeSubmitQuiz(
  quizRepo: QuizRepository,
  enrollmentRepo: EnrollmentRepository,
  progressRepo: ProgressRepository,
) {
  return async (input: SubmitQuizInput): Promise<QuizResult> => {
    // 1. Obtener el módulo y el enrollment
    const [moduleRow] = await query<{ course_id: number }>(
      `SELECT course_id FROM modules WHERE id = $1`,
      [input.moduleId],
    );
    if (!moduleRow) throw new NotFoundError("Módulo no encontrado");

    const enrollment = await enrollmentRepo.findByUserAndCourse(
      input.userId,
      Number(moduleRow.course_id),
    );
    if (!enrollment) {
      throw new DomainError(
        "No estás inscrito en este curso",
        403,
        "NOT_ENROLLED",
      );
    }

    // 2. Obtener el quiz del módulo
    const [quizRow] = await query<{ id: number }>(
      `SELECT id FROM quizzes WHERE module_id = $1 LIMIT 1`,
      [input.moduleId],
    );
    if (!quizRow) throw new NotFoundError("Este módulo no tiene quiz");

    const quizId = Number(quizRow.id);

    // 3. Evaluar y guardar
    const result = await quizRepo.submitAttempt({
      quizId,
      userId: input.userId,
      enrollmentId: enrollment.id,
      answers: input.answers,
    });

    // 4. Si aprobó, marcar el módulo como completado
    if (result.passed) {
      await progressRepo.markModuleComplete(
        enrollment.id,
        input.moduleId,
        result.score,
      );
    }

    return result;
  };
}
