import { query } from "@shared/config/db.js";
import { NotFoundError } from "@core/domain/errors/NotFoundError.js";
import { DomainError } from "@core/domain/errors/DomainError.js";

export interface UpdateCourseInput {
  courseId: number;
  title?: string;
  slug?: string;
  description?: string;
  shortDescription?: string;
  imageUrl?: string;
  status?: "DRAFT" | "PUBLISHED" | "ARCHIVED";
}

export function makeUpdateCourse() {
  return async (input: UpdateCourseInput): Promise<void> => {
    const fields: string[] = [];
    const values: unknown[] = [];
    let idx = 1;

    if (input.title !== undefined) {
      fields.push(`title = $${idx++}`);
      values.push(input.title);
    }
    if (input.slug !== undefined) {
      // Verificar slug único
      const existing = await query<{ id: number }>(
        `SELECT id FROM courses WHERE slug = $1 AND id <> $2`,
        [input.slug, input.courseId],
      );
      if (existing[0]) {
        throw new DomainError(
          `Ya existe otro curso con el slug "${input.slug}"`,
          409,
          "SLUG_TAKEN",
        );
      }
      fields.push(`slug = $${idx++}`);
      values.push(input.slug);
    }
    if (input.description !== undefined) {
      fields.push(`description = $${idx++}`);
      values.push(input.description);
    }
    if (input.shortDescription !== undefined) {
      fields.push(`short_description = $${idx++}`);
      values.push(input.shortDescription);
    }
    if (input.imageUrl !== undefined) {
      fields.push(`image_url = $${idx++}`);
      values.push(input.imageUrl);
    }
    if (input.status !== undefined) {
      fields.push(`status = $${idx++}`);
      values.push(input.status);
      if (input.status === "PUBLISHED") {
        fields.push(`published_at = COALESCE(published_at, NOW())`);
      }
    }

    if (fields.length === 0) return;

    fields.push(`updated_at = NOW()`);
    values.push(input.courseId);

    const result = await query(
      `UPDATE courses SET ${fields.join(", ")} WHERE id = $${idx} AND deleted_at IS NULL`,
      values,
    );

    if (result.length === 0) {
      // No devuelve rows pero tampoco error, verificamos existencia
      const check = await query<{ id: number }>(
        `SELECT id FROM courses WHERE id = $1 AND deleted_at IS NULL`,
        [input.courseId],
      );
      if (!check[0]) throw new NotFoundError("Curso no encontrado");
    }
  };
}
