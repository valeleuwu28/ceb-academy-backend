import { query } from "@shared/config/db.js";
import { NotFoundError } from "@core/domain/errors/NotFoundError.js";

export interface AdminCourseDetail {
  id: number;
  title: string;
  slug: string;
  description: string | null;
  shortDescription: string | null;
  imageUrl: string | null;
  status: string;
  sectionId: number | null; // ✅ AGREGADO
  createdAt: string;
}

export function makeGetAdminCourseDetail() {
  return async (courseId: number): Promise<AdminCourseDetail> => {
    const [row] = await query<{
      id: number;
      title: string;
      slug: string;
      description: string | null;
      short_description: string | null;
      image_url: string | null;
      status: string;
      section_id: number | null; // ✅ AGREGADO
      created_at: Date;
    }>(
      `SELECT 
        id, title, slug, description, short_description, 
        image_url, status, section_id, created_at -- ✅ AGREGADO section_id
       FROM courses 
       WHERE id = $1 AND deleted_at IS NULL`,
      [courseId],
    );
    if (!row) throw new NotFoundError("Curso no encontrado");

    return {
      id: Number(row.id),
      title: row.title,
      slug: row.slug,
      description: row.description,
      shortDescription: row.short_description,
      imageUrl: row.image_url,
      status: row.status,
      sectionId: row.section_id ? Number(row.section_id) : null, // ✅ AGREGADO
      createdAt: row.created_at.toISOString(),
    };
  };
}
