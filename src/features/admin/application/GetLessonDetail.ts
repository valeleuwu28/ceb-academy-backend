import { query } from "@shared/config/db.js";
import { NotFoundError } from "@core/domain/errors/NotFoundError.js";

export interface LessonDetail {
  id: number;
  moduleId: number;
  courseId: number;
  title: string;
  description: string | null;
  orderNumber: number;
  estimatedMinutes: number | null;
}

export function makeGetLessonDetail() {
  return async (lessonId: number): Promise<LessonDetail> => {
    const [row] = await query<{
      id: number;
      module_id: number;
      course_id: number;
      title: string;
      description: string | null;
      order_number: number;
      estimated_minutes: number | null;
    }>(
      `SELECT 
        l.id, l.module_id, m.course_id, l.title, l.description, 
        l.order_number, l.estimated_minutes
       FROM lessons l
       JOIN modules m ON m.id = l.module_id
       WHERE l.id = $1 AND l.deleted_at IS NULL`,
      [lessonId],
    );
    if (!row) throw new NotFoundError("Lección no encontrada");

    return {
      id: Number(row.id),
      moduleId: Number(row.module_id),
      courseId: Number(row.course_id),
      title: row.title,
      description: row.description,
      orderNumber: row.order_number,
      estimatedMinutes: row.estimated_minutes,
    };
  };
}
