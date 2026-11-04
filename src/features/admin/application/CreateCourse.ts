import type { AdminRepository } from "@core/ports/AdminRepository.js";
import type { AdminCourseSummary } from "@core/domain/entities/Admin.js";
import { query } from "@shared/config/db.js";
import { DomainError } from "@core/domain/errors/DomainError.js";

export interface CreateCourseInput {
  title: string;
  slug?: string;
  description?: string;
  shortDescription?: string;
  imageUrl?: string;
  status?: "DRAFT" | "PUBLISHED" | "ARCHIVED";
  createdBy: number;
  sectionId: number;
}

function slugify(text: string): string {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

export function makeCreateCourse() {
  return async (input: CreateCourseInput): Promise<{ id: number }> => {
    const restrictions = await query<{ section_id: number }>(
      `SELECT section_id FROM admin_sections WHERE user_id = $1`,
      [input.createdBy],
    );

    if (restrictions.length > 0) {
      const allowed = restrictions.map((r) => Number(r.section_id));
      if (!allowed.includes(input.sectionId)) {
        throw new DomainError(
          "No tienes permiso para crear cursos en esta sección",
          403,
          "FORBIDDEN_SECTION",
        );
      }
    }

    const slug =
      input.slug?.trim() ||
      input.title.toLowerCase().replace(/[^a-z0-9]+/g, "-");

    const [row] = await query<{ id: number }>(
      `INSERT INTO courses (title, slug, description, short_description, image_url, status, created_by, section_id)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8) RETURNING id`,
      [
        input.title,
        slug,
        input.description ?? null,
        input.shortDescription ?? null,
        input.imageUrl ?? null,
        input.status ?? "DRAFT",
        input.createdBy,
        input.sectionId,
      ],
    );

    return { id: Number(row.id) };
  };
}
