import type { QuizRepository } from "@core/ports/QuizRepository.js";
import type { EnrollmentRepository } from "@core/ports/EnrollmentRepository.js";
import type { Quiz } from "@core/domain/entities/Quiz.js";
import { NotFoundError } from "@core/domain/errors/NotFoundError.js";
import { DomainError } from "@core/domain/errors/DomainError.js";
import { query } from "@shared/config/db.js";
import { PostgresProgressRepository } from "@features/progress/infrastructure/PostgresProgressRepository";

const QUESTIONS_PER_ATTEMPT = 10;

export function makeStartQuiz(
  quizRepo: QuizRepository,
  enrollmentRepo: EnrollmentRepository,
  progressRepo: PostgresProgressRepository,
) {
  return async (userId: number, moduleId: number): Promise<Quiz> => {
    // 1. Verificar que el usuario esté inscrito en el curso
    const [moduleRow] = await query<{ course_id: number }>(
      `SELECT course_id FROM modules WHERE id = $1`,
      [moduleId],
    );
    if (!moduleRow) throw new NotFoundError("Módulo no encontrado");

    const enrollment = await enrollmentRepo.findByUserAndCourse(
      userId,
      Number(moduleRow.course_id),
    );
    if (!enrollment) {
      throw new DomainError(
        "No estás inscrito en este curso",
        403,
        "NOT_ENROLLED",
      );
    }

    // 2. Verificar que TODAS las lecciones del módulo estén completas
    const totalLessons = await query<{ count: string }>(
      `SELECT COUNT(*)::text AS count FROM lessons
       WHERE module_id = $1 AND deleted_at IS NULL`,
      [moduleId],
    );

    const completedLessons = await query<{ count: string }>(
      `SELECT COUNT(*)::text AS count
       FROM lesson_progress lp
       JOIN lessons l ON l.id = lp.lesson_id
       WHERE lp.enrollment_id = $1
         AND lp.completed = TRUE
         AND l.module_id = $2
         AND l.deleted_at IS NULL`,
      [enrollment.id, moduleId],
    );

    const total = Number(totalLessons[0]?.count ?? 0);
    const done = Number(completedLessons[0]?.count ?? 0);

    if (total === 0 || done < total) {
      throw new DomainError(
        "Debes completar todas las lecciones del módulo antes de rendir el quiz",
        403,
        "LESSONS_INCOMPLETE",
      );
    }

    // 3. Obtener el quiz con preguntas aleatorias
    const quiz = await quizRepo.getQuizByModule(
      moduleId,
      QUESTIONS_PER_ATTEMPT,
    );
    if (!quiz) {
      throw new NotFoundError("Este módulo no tiene quiz asignado");
    }

    return quiz;
  };
}
