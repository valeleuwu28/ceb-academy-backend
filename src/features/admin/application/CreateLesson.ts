import { query } from "@shared/config/db.js";

export interface CreateLessonInput {
  moduleId: number;
  title: string;
  description?: string;
  estimatedMinutes?: number;
}

export function makeCreateLesson() {
  return async (input: CreateLessonInput): Promise<{ id: number }> => {
    const [maxOrder] = await query<{ max: string | null }>(
      `SELECT MAX(order_number)::text AS max FROM lessons 
       WHERE module_id = $1 AND deleted_at IS NULL`,
      [input.moduleId],
    );
    const orderNumber = Number(maxOrder?.max ?? 0) + 1;

    const [row] = await query<{ id: number }>(
      `INSERT INTO lessons (module_id, title, description, order_number, estimated_minutes)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING id`,
      [
        input.moduleId,
        input.title,
        input.description ?? null,
        orderNumber,
        input.estimatedMinutes ?? null,
      ],
    );

    return { id: Number(row.id) };
  };
}
