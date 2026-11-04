import type { CourseRepository } from "@core/ports/CourseRepository.js";
import type {
  Course,
  CourseWithModules,
  ModuleWithContent,
  LessonSummary,
  QuizSummary,
} from "@core/domain/entities/Course.js";
import { query } from "@shared/config/db.js";

interface CourseRow {
  id: number;
  title: string;
  slug: string;
  description: string | null;
  short_description: string | null;
  image_url: string | null;
  status: string;
  total_modules: string;
  section_id: number | null; // <-- Agregado
  section_name: string | null; // <-- Agregado
}

interface ModuleRow {
  id: number;
  course_id: number;
  title: string;
  description: string | null;
  order_number: number;
  passing_score: string;
}

interface LessonRow {
  id: number;
  module_id: number;
  title: string;
  description: string | null;
  order_number: number;
  estimated_minutes: number | null;
}

interface QuizRow {
  id: number;
  module_id: number;
  title: string;
  passing_score: string;
  question_count: string;
}

// ✅ CORRECCIÓN 1: Mapeo correcto
function mapCourse(row: CourseRow): Course {
  return {
    id: Number(row.id),
    title: row.title,
    slug: row.slug,
    description: row.description,
    shortDescription: row.short_description,
    imageUrl: row.image_url,
    status: row.status as Course["status"],
    totalModules: Number(row.total_modules),
    sectionId: row.section_id ? Number(row.section_id) : undefined,
    sectionName: row.section_name || undefined,
  };
}

export class PostgresCourseRepository implements CourseRepository {
  async findAllPublished(): Promise<Course[]> {
    const rows = await query<CourseRow>(`
      SELECT 
        c.id, c.title, c.slug, c.description, c.short_description,
        c.image_url, c.status, c.section_id,
        s.name AS section_name,
        COUNT(m.id)::text AS total_modules
      FROM courses c
      LEFT JOIN modules m ON m.course_id = c.id AND m.deleted_at IS NULL
      LEFT JOIN sections s ON s.id = c.section_id
      WHERE c.status = 'PUBLISHED' AND c.deleted_at IS NULL
      GROUP BY c.id, s.name
      ORDER BY c.created_at ASC
    `);

    // ✅ CORRECCIÓN 2: Retorno correcto usando mapCourse
    return rows.map(mapCourse);
  }

  async findById(id: number): Promise<CourseWithModules | null> {
    const [course] = await query<CourseRow>(
      `
      SELECT
        c.id, c.title, c.slug, c.description, c.short_description,
        c.image_url, c.status, c.section_id,
        s.name AS section_name,
        COUNT(m.id)::text AS total_modules
      FROM courses c
      LEFT JOIN modules m ON m.course_id = c.id AND m.deleted_at IS NULL
      LEFT JOIN sections s ON s.id = c.section_id
      WHERE c.id = $1 AND c.deleted_at IS NULL
      GROUP BY c.id, s.name
      `,
      [id],
    );
    if (!course) return null;

    const modules = await this.findModulesByCourse(Number(course.id));
    return { ...mapCourse(course), modules };
  }

  async findBySlug(slug: string): Promise<CourseWithModules | null> {
    const [course] = await query<CourseRow>(
      `
      SELECT
        c.id, c.title, c.slug, c.description, c.short_description,
        c.image_url, c.status, c.section_id,
        s.name AS section_name,
        COUNT(m.id)::text AS total_modules
      FROM courses c
      LEFT JOIN modules m ON m.course_id = c.id AND m.deleted_at IS NULL
      LEFT JOIN sections s ON s.id = c.section_id
      WHERE c.slug = $1 AND c.deleted_at IS NULL
      GROUP BY c.id, s.name
      `,
      [slug],
    );
    if (!course) return null;

    const modules = await this.findModulesByCourse(Number(course.id));
    return { ...mapCourse(course), modules };
  }

  private async findModulesByCourse(
    courseId: number,
  ): Promise<ModuleWithContent[]> {
    const modules = await query<ModuleRow>(
      `
      SELECT id, course_id, title, description, order_number, passing_score
      FROM modules
      WHERE course_id = $1 AND deleted_at IS NULL
      ORDER BY order_number ASC
      `,
      [courseId],
    );

    if (modules.length === 0) return [];

    const moduleIds = modules.map((m) => Number(m.id));

    const lessons = await query<LessonRow>(
      `
      SELECT id, module_id, title, description, order_number, estimated_minutes
      FROM lessons
      WHERE module_id = ANY($1::bigint[]) AND deleted_at IS NULL
      ORDER BY order_number ASC
      `,
      [moduleIds],
    );

    const quizzes = await query<QuizRow>(
      `
      SELECT q.id, q.module_id, q.title, q.passing_score,
        COUNT(qu.id)::text AS question_count
      FROM quizzes q
      LEFT JOIN questions qu ON qu.quiz_id = q.id
      WHERE q.module_id = ANY($1::bigint[])
      GROUP BY q.id
      `,
      [moduleIds],
    );

    return modules.map((mod) => {
      const modId = Number(mod.id);

      const modLessons: LessonSummary[] = lessons
        .filter((l) => Number(l.module_id) === modId)
        .map((l) => ({
          id: Number(l.id),
          moduleId: Number(l.module_id),
          title: l.title,
          description: l.description,
          orderNumber: l.order_number,
          estimatedMinutes: l.estimated_minutes,
        }));

      const quizRow = quizzes.find((q) => Number(q.module_id) === modId);
      const quiz: QuizSummary | null = quizRow
        ? {
            id: Number(quizRow.id),
            moduleId: Number(quizRow.module_id),
            title: quizRow.title,
            passingScore: Number(quizRow.passing_score),
            questionCount: Number(quizRow.question_count),
          }
        : null;

      return {
        id: modId,
        courseId: Number(mod.course_id),
        title: mod.title,
        description: mod.description,
        orderNumber: mod.order_number,
        passingScore: Number(mod.passing_score),
        lessons: modLessons,
        quiz,
      };
    });
  }
}
