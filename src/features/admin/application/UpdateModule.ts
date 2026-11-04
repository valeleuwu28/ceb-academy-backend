import { query } from "@shared/config/db.js";
import { NotFoundError } from "@core/domain/errors/NotFoundError.js";

export interface UpdateModuleInput {
  moduleId: number;
  title?: string;
  description?: string;
  passingScore?: number;
}

export function makeUpdateModule() {
  return async (input: UpdateModuleInput): Promise<void> => {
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
    if (input.passingScore !== undefined) {
      fields.push(`passing_score = $${idx++}`);
      values.push(input.passingScore);
    }

    if (fields.length === 0) return;
    fields.push(`updated_at = NOW()`);
    values.push(input.moduleId);

    await query(
      `UPDATE modules SET ${fields.join(", ")} WHERE id = $${idx} AND deleted_at IS NULL`,
      values,
    );

    const check = await query<{ id: number }>(
      `SELECT id FROM modules WHERE id = $1 AND deleted_at IS NULL`,
      [input.moduleId],
    );
    if (!check[0]) throw new NotFoundError("Módulo no encontrado");
  };
}
