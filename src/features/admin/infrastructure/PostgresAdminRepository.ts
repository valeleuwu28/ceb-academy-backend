import {
  AdminCourseSummary,
  AdminLessonSummary,
  AdminModuleSummary,
  AdminQuizSummary,
} from "@core/domain/entities/Admin";
import { query } from "@shared/config/db.js";
import type {
  AdminRepository,
  AdminStats,
  Section,
} from "@core/ports/AdminRepository.js";

export class PostgresAdminRepository implements AdminRepository {
  async getStats(userId?: number): Promise<AdminStats> {
    // 1. Filtro por secciones del admin
    const allowedSections =
      userId === undefined
        ? []
        : await query<{ section_id: number }>(
            `SELECT section_id FROM admin_sections WHERE user_id = $1`,
            [userId],
          );
    const sectionIds = allowedSections.map((s) => Number(s.section_id));
    const hasRestrictions = sectionIds.length > 0;

    const filter = hasRestrictions
      ? `AND c.section_id = ANY($1::bigint[])`
      : "";
    const whereSection = hasRestrictions
      ? `c.section_id = ANY($1::bigint[])`
      : "1=1";
    const params = hasRestrictions ? [sectionIds] : [];

    // 2. Conteos generales (BLINDADO)
    const [users, courses, certs, quizzes, enrollments] = await Promise.all([
      query<any>(
        `SELECT COUNT(*)::text as count FROM users WHERE deleted_at IS NULL`,
      ),

      query<any>(
        `SELECT 
          COUNT(*)::text as total, 
          COUNT(*) FILTER (WHERE status = 'PUBLISHED')::text as pub,
          COUNT(*) FILTER (WHERE status = 'DRAFT')::text as draft
        FROM courses c WHERE deleted_at IS NULL ${filter}`,
        params,
      ),

      query<any>(
        `SELECT COUNT(*)::text as count FROM certificates ct JOIN courses c ON c.id = ct.course_id WHERE c.deleted_at IS NULL ${filter}`,
        params,
      ),

      query<any>(
        `SELECT 
          COUNT(qa.id)::text as total,
          COUNT(qa.id) FILTER (WHERE qa.passed = TRUE)::text as passed
        FROM quiz_attempts qa 
        JOIN courses c ON c.id = (SELECT course_id FROM modules WHERE id = (SELECT module_id FROM quizzes WHERE id = qa.quiz_id))
        WHERE ${whereSection}`,
        params,
      ),

      query<any>(
        `SELECT COUNT(*)::text as total FROM enrollments e JOIN courses c ON c.id = e.course_id WHERE ${whereSection}`,
        params,
      ),
    ]);

    // 3. Actividad reciente
    const recent = await query<any>(
      `SELECT 
        e.id::text as id, u.full_name as student, 'Inscripción completada' as action,
        c.title as course, TO_CHAR(e.started_at, 'DD Mon · HH24:MI') as date
      FROM enrollments e
      JOIN users u ON u.id = e.user_id
      JOIN courses c ON c.id = e.course_id
      WHERE ${whereSection}
      ORDER BY e.started_at DESC LIMIT 5`,
      params,
    );

    // 4. Último borrador
    const [latestDraft] = await query<any>(
      `SELECT id::text, title, TO_CHAR(updated_at, 'DD Mon · HH24:MI') as "updatedAt"
      FROM courses c WHERE status = 'DRAFT' AND deleted_at IS NULL ${filter}
      ORDER BY updated_at DESC LIMIT 1`,
      params,
    );

    // 5. Enrollments por mes
    const months = await query<any>(
      `SELECT TO_CHAR(e.started_at, 'Mon') as month, COUNT(e.id)::text as count
      FROM enrollments e JOIN courses c ON c.id = e.course_id
      WHERE e.started_at >= NOW() - INTERVAL '6 months' AND ${whereSection}
      GROUP BY TO_CHAR(e.started_at, 'Mon'), DATE_TRUNC('month', e.started_at)
      ORDER BY DATE_TRUNC('month', e.started_at)`,
      params,
    );

    // 6. Stats por sección
    let secStats: any[] = [];
    if (hasRestrictions) {
      secStats = await query<any>(
        `SELECT s.name, COUNT(c.id)::text as count
         FROM sections s
         LEFT JOIN courses c ON c.section_id = s.id AND c.deleted_at IS NULL
         WHERE s.id = ANY($1::bigint[])
         GROUP BY s.name`,
        [sectionIds],
      );
    } else {
      secStats = await query<any>(
        `SELECT s.name, COUNT(c.id)::text as count
         FROM sections s
         LEFT JOIN courses c ON c.section_id = s.id AND c.deleted_at IS NULL
         GROUP BY s.name`,
      );
    }

    const totalQ = Number(quizzes[0]?.total || 0);
    const passedQ = Number(quizzes[0]?.passed || 0);
    const totalEnrollments = Number(enrollments[0]?.total || 0);
    const totalCerts = Number(certs[0]?.count || 0);

    return {
      totalUsers: Number(users[0].count),
      totalStudents: Math.max(0, Number(users[0].count) - 3),
      totalCourses: Number(courses[0].total),
      publishedCourses: Number(courses[0].pub),
      draftCourses: Number(courses[0].draft),
      completionRate:
        totalEnrollments > 0
          ? Math.round((totalCerts / totalEnrollments) * 100)
          : 0,
      certificatesIssued: totalCerts,
      quizzesPassedRate: totalQ > 0 ? Math.round((passedQ / totalQ) * 100) : 0,
      monthlyEnrollments: months.map((m) => ({
        month: m.month,
        count: Number(m.count),
      })),
      recentActivity: recent,
      latestDraft: latestDraft || null,
      sectionStats: secStats.map((s) => ({
        name: s.name,
        count: Number(s.count),
      })),
    };
  }

  async getMySections(userId: number): Promise<Section[]> {
    const restrictions = await query<{ section_id: number }>(
      `SELECT section_id FROM admin_sections WHERE user_id = $1`,
      [userId],
    );

    if (restrictions.length > 0) {
      const sectionIds = restrictions.map((r) => Number(r.section_id));
      return await query<Section>(
        `SELECT id, name, slug FROM sections WHERE id = ANY($1::bigint[]) ORDER BY name`,
        [sectionIds],
      );
    }

    return await query<Section>(
      `SELECT id, name, slug FROM sections ORDER BY name`,
    );
  }

  async getCoursesWithStats(userId: number): Promise<AdminCourseSummary[]> {
    const allowedSections = await query<{ section_id: number }>(
      `SELECT section_id FROM admin_sections WHERE user_id = $1`,
      [userId],
    );

    const sectionIds = allowedSections.map((s) => Number(s.section_id));
    const hasRestrictions = sectionIds.length > 0;

    const filterClause = hasRestrictions
      ? `AND c.section_id = ANY($1::bigint[])`
      : "";
    const queryParams = hasRestrictions ? [sectionIds] : [];

    const courses = await query<any>(
      `SELECT
        c.id, c.title, c.slug, c.short_description, c.status,
        c.image_url, c.created_at, c.section_id,
        s.name AS section_name,
        COALESCE((SELECT COUNT(*) FROM modules m WHERE m.course_id = c.id AND m.deleted_at IS NULL), 0)::text AS modules_count,
        COALESCE((SELECT COUNT(*) FROM lessons l JOIN modules m ON m.id = l.module_id WHERE m.course_id = c.id AND l.deleted_at IS NULL AND m.deleted_at IS NULL), 0)::text AS lessons_count,
        COALESCE((SELECT COUNT(*) FROM enrollments e WHERE e.course_id = c.id), 0)::text AS enrollments_count,
        COALESCE((SELECT COUNT(*) FROM enrollments e WHERE e.course_id = c.id AND e.status = 'COMPLETED'), 0)::text AS completed_enrollments_count,
        COALESCE((SELECT COUNT(*) FROM certificates ct WHERE ct.course_id = c.id AND ct.revoked_at IS NULL), 0)::text AS certificates_count
      FROM courses c
      LEFT JOIN sections s ON s.id = c.section_id
      WHERE c.deleted_at IS NULL ${filterClause}
      ORDER BY c.created_at DESC`,
      queryParams,
    );

    if (courses.length === 0) return [];

    const courseIds = courses.map((c) => Number(c.id));

    const modules = await query<any>(
      `SELECT id, course_id, title, description, order_number, passing_score
       FROM modules
       WHERE course_id = ANY($1::bigint[]) AND deleted_at IS NULL
       ORDER BY order_number ASC`,
      [courseIds],
    );

    const moduleIds = modules.map((m) => Number(m.id));

    let lessons: any[] = [];
    if (moduleIds.length > 0) {
      lessons = await query<any>(
        `SELECT id, module_id, title, order_number, estimated_minutes
         FROM lessons
         WHERE module_id = ANY($1::bigint[]) AND deleted_at IS NULL
         ORDER BY order_number ASC`,
        [moduleIds],
      );
    }

    const lessonIds = lessons.map((l) => Number(l.id));

    let blockCounts: any[] = [];
    if (lessonIds.length > 0) {
      blockCounts = await query<any>(
        `SELECT lesson_id, COUNT(*)::text AS count
         FROM content_blocks
         WHERE lesson_id = ANY($1::bigint[])
         GROUP BY lesson_id`,
        [lessonIds],
      );
    }

    let quizzes: any[] = [];
    if (moduleIds.length > 0) {
      quizzes = await query<any>(
        `SELECT q.id, q.module_id, q.title, q.passing_score,
                COUNT(qu.id)::text AS question_count
         FROM quizzes q
         LEFT JOIN questions qu ON qu.quiz_id = q.id
         WHERE q.module_id = ANY($1::bigint[])
         GROUP BY q.id`,
        [moduleIds],
      );
    }

    const blockCountMap = new Map(
      blockCounts.map((b) => [Number(b.lesson_id), Number(b.count)]),
    );
    const quizByModule = new Map(quizzes.map((q) => [Number(q.module_id), q]));

    return courses.map((course): AdminCourseSummary => {
      const courseId = Number(course.id);

      const courseModules: AdminModuleSummary[] = modules
        .filter((m) => Number(m.course_id) === courseId)
        .map((m) => {
          const moduleId = Number(m.id);

          const moduleLessons: AdminLessonSummary[] = lessons
            .filter((l) => Number(l.module_id) === moduleId)
            .map((l) => ({
              id: Number(l.id),
              title: l.title,
              orderNumber: l.order_number,
              estimatedMinutes: l.estimated_minutes,
              contentBlocksCount: blockCountMap.get(Number(l.id)) ?? 0,
            }));

          const quizRow = quizByModule.get(moduleId);
          const quiz: AdminQuizSummary | null = quizRow
            ? {
                id: Number(quizRow.id),
                title: quizRow.title,
                passingScore: Number(quizRow.passing_score),
                questionCount: Number(quizRow.question_count),
              }
            : null;

          return {
            id: moduleId,
            title: m.title,
            description: m.description,
            orderNumber: m.order_number,
            passingScore: Number(m.passing_score),
            lessonsCount: moduleLessons.length,
            lessons: moduleLessons,
            quiz,
          };
        });

      return {
        id: courseId,
        title: course.title,
        slug: course.slug,
        sectionId: course.section_id ? Number(course.section_id) : null,
        sectionName: course.section_name || null,
        shortDescription: course.short_description,
        status: course.status as AdminCourseSummary["status"],
        imageUrl: course.image_url,
        createdAt: course.created_at.toISOString(),
        modulesCount: Number(course.modules_count),
        lessonsCount: Number(course.lessons_count),
        enrollmentsCount: Number(course.enrollments_count),
        completedEnrollmentsCount: Number(course.completed_enrollments_count),
        certificatesCount: Number(course.certificates_count),
        modules: courseModules,
      };
    });
  }
}
