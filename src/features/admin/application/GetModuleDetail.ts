import { query } from "@shared/config/db.js";
import { NotFoundError } from "@core/domain/errors/NotFoundError.js";

export interface ModuleDetail {
  id: number;
  courseId: number;
  title: string;
  description: string | null;
  orderNumber: number;
  passingScore: number;
  hasQuiz: boolean;
}

export function makeGetModuleDetail() {
  return async (moduleId: number): Promise<ModuleDetail> => {
    const [row] = await query<{
      id: number;
      course_id: number;
      title: string;
      description: string | null;
      order_number: number;
      passing_score: string;
      has_quiz: boolean;
    }>(
      `SELECT 
        m.id, m.course_id, m.title, m.description, 
        m.order_number, m.passing_score,
        EXISTS(SELECT 1 FROM quizzes q WHERE q.module_id = m.id) AS has_quiz
       FROM modules m
       WHERE m.id = $1 AND m.deleted_at IS NULL`,
      [moduleId],
    );
    if (!row) throw new NotFoundError("Módulo no encontrado");

    return {
      id: Number(row.id),
      courseId: Number(row.course_id),
      title: row.title,
      description: row.description,
      orderNumber: row.order_number,
      passingScore: Number(row.passing_score),
      hasQuiz: row.has_quiz,
    };
  };
}
