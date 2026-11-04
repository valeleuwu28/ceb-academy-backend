import type { EnrollmentRepository } from "@core/ports/EnrollmentRepository.js";
import type {
  Enrollment,
  EnrollmentStatus,
} from "@core/domain/entities/Enrollment.js";
import { query } from "@shared/config/db.js";

interface EnrollmentRow {
  id: number;
  user_id: number;
  course_id: number;
  status: string;
  progress_pct: string;
  started_at: Date;
  completed_at: Date | null;
  last_access_at: Date | null;
}

function mapRow(row: EnrollmentRow): Enrollment {
  return {
    id: Number(row.id),
    userId: Number(row.user_id),
    courseId: Number(row.course_id),
    status: row.status as EnrollmentStatus,
    progressPct: Number(row.progress_pct),
    startedAt: row.started_at,
    completedAt: row.completed_at,
    lastAccessAt: row.last_access_at,
  };
}

export class PostgresEnrollmentRepository implements EnrollmentRepository {
  async findByUserAndCourse(
    userId: number,
    courseId: number,
  ): Promise<Enrollment | null> {
    const rows = await query<EnrollmentRow>(
      `SELECT * FROM enrollments WHERE user_id = $1 AND course_id = $2 LIMIT 1`,
      [userId, courseId],
    );
    return rows[0] ? mapRow(rows[0]) : null;
  }

  async findAllByUser(userId: number): Promise<Enrollment[]> {
    const rows = await query<EnrollmentRow>(
      `SELECT * FROM enrollments WHERE user_id = $1 ORDER BY last_access_at DESC NULLS LAST, started_at DESC`,
      [userId],
    );
    return rows.map(mapRow);
  }

  async create(userId: number, courseId: number): Promise<Enrollment> {
    const rows = await query<EnrollmentRow>(
      `INSERT INTO enrollments (user_id, course_id, status, progress_pct)
       VALUES ($1, $2, 'IN_PROGRESS', 0)
       RETURNING *`,
      [userId, courseId],
    );
    return mapRow(rows[0]);
  }

  async updateProgress(
    enrollmentId: number,
    progressPct: number,
  ): Promise<void> {
    await query(
      `UPDATE enrollments 
       SET progress_pct = $2, last_access_at = NOW(), updated_at = NOW()
       WHERE id = $1`,
      [enrollmentId, progressPct],
    );
  }

  async markCompleted(enrollmentId: number): Promise<void> {
    await query(
      `UPDATE enrollments 
       SET status = 'COMPLETED', progress_pct = 100, completed_at = NOW(), updated_at = NOW()
       WHERE id = $1`,
      [enrollmentId],
    );
  }

  async touchLastAccess(enrollmentId: number): Promise<void> {
    await query(`UPDATE enrollments SET last_access_at = NOW() WHERE id = $1`, [
      enrollmentId,
    ]);
  }
}
