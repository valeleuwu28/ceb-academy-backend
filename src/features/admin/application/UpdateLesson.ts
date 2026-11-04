import { query } from "@shared/config/db.js";
import { NotFoundError } from "@core/domain/errors/NotFoundError.js";

export interface UpdateLessonInput {
  lessonId: number;
  title?: string;
  description?: string;
  estimatedMinutes?: number;
}

export function makeUpdateLesson() {
  return async (input: UpdateLessonInput): Promise<void> => {
    const fields: string[] = [];
    const values: unknown[] = [];
    let idx = 1;

    if (input.title !== undefined) {
      fields.push(`title = $${idx++}`);
      values.push(input.title);
    }
    if (input.description !== undefined) {
      fields.push(`description = $${idx++}`);
      values.push(input.description);
    }
    if (input.estimatedMinutes !== undefined) {
      fields.push(`estimated_minutes = $${idx++}`);
      values.push(input.estimatedMinutes);
    }

    if (fields.length === 0) return;
    fields.push(`updated_at = NOW()`);
    values.push(input.lessonId);

    await query(
      `UPDATE lessons SET ${fields.join(", ")} WHERE id = $${idx} AND deleted_at IS NULL`,
      values,
    );

    const check = await query<{ id: number }>(
      `SELECT id FROM lessons WHERE id = $1 AND deleted_at IS NULL`,
      [input.lessonId],
    );
    if (!check[0]) throw new NotFoundError("Lección no encontrada");
  };
}
