import { query } from "@shared/config/db.js";
import { DomainError } from "@core/domain/errors/DomainError.js";

export interface CreateModuleInput {
  courseId: number;
  title: string;
  description?: string;
  passingScore?: number;
}

export function makeCreateModule() {
  return async (input: CreateModuleInput): Promise<{ id: number }> => {
    // Calcular order_number
    const [maxOrder] = await query<{ max: string | null }>(
      `SELECT MAX(order_number)::text AS max FROM modules 
       WHERE course_id = $1 AND deleted_at IS NULL`,
      [input.courseId],
    );
    const orderNumber = Number(maxOrder?.max ?? 0) + 1;

    const [row] = await query<{ id: number }>(
      `INSERT INTO modules (course_id, title, description, order_number, passing_score)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING id`,
      [
        input.courseId,
        input.title,
        input.description ?? null,
        orderNumber,
        input.passingScore ?? 60,
      ],
    );

    return { id: Number(row.id) };
  };
}
