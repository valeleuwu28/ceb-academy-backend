import { query } from "@shared/config/db.js";
import { DomainError } from "@core/domain/errors/DomainError.js";

export function makePublishCourse() {
  return async (courseId: number): Promise<void> => {
    // Validar que tenga al menos 1 módulo
    const modules = await query<{ count: string }>(
      `SELECT COUNT(*)::text AS count FROM modules WHERE course_id = $1 AND deleted_at IS NULL`,
      [courseId],
    );
    if (Number(modules[0]?.count ?? 0) === 0) {
      throw new DomainError(
        "No puedes publicar un curso sin módulos",
        400,
        "NO_MODULES",
      );
    }

    await query(
      `UPDATE courses 
       SET status = 'PUBLISHED', 
           published_at = COALESCE(published_at, NOW()),
           updated_at = NOW()
       WHERE id = $1`,
      [courseId],
    );
  };
}
