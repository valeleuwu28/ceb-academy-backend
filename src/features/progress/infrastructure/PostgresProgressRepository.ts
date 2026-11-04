import type { ProgressRepository } from "@core/ports/ProgressRepository.js";
import type {
  ModuleProgress,
  LessonProgress,
} from "@core/domain/entities/Enrollment.js";
import { query } from "@shared/config/db.js";

interface ModuleProgressRow {
  id: number;
  enrollment_id: number;
  module_id: number;
  completed: boolean;
  best_score: string | null;
  attempts_count: number;
  completed_at: Date | null;
}

interface LessonProgressRow {
  id: number;
  enrollment_id: number;
  lesson_id: number;
  completed: boolean;
  completed_at: Date | null;
}

function mapModuleProgress(row: ModuleProgressRow): ModuleProgress {
  return {
    id: Number(row.id),
    enrollmentId: Number(row.enrollment_id),
    moduleId: Number(row.module_id),
    completed: row.completed,
    bestScore: row.best_score === null ? null : Number(row.best_score),
    attemptsCount: Number(row.attempts_count),
    completedAt: row.completed_at,
  };
}

function mapLessonProgress(row: LessonProgressRow): LessonProgress {
  return {
    id: Number(row.id),
    enrollmentId: Number(row.enrollment_id),
    lessonId: Number(row.lesson_id),
    completed: row.completed,
    completedAt: row.completed_at,
  };
}

export class PostgresProgressRepository implements ProgressRepository {
  async markLessonComplete(
    enrollmentId: number,
    lessonId: number,
  ): Promise<LessonProgress> {
    const rows = await query<LessonProgressRow>(
      `INSERT INTO lesson_progress (enrollment_id, lesson_id, completed, completed_at)
       VALUES ($1, $2, TRUE, NOW())
       ON CONFLICT (enrollment_id, lesson_id)
       DO UPDATE SET completed = TRUE, completed_at = NOW(), updated_at = NOW()
       RETURNING *`,
      [enrollmentId, lessonId],
    );
    return mapLessonProgress(rows[0]);
  }

  async getLessonProgressByEnrollment(
    enrollmentId: number,
  ): Promise<LessonProgress[]> {
    const rows = await query<LessonProgressRow>(
      `SELECT * FROM lesson_progress WHERE enrollment_id = $1`,
      [enrollmentId],
    );
    return rows.map(mapLessonProgress);
  }

  async getModuleProgress(
    enrollmentId: number,
    moduleId: number,
  ): Promise<ModuleProgress | null> {
    const rows = await query<ModuleProgressRow>(
      `SELECT * FROM module_progress WHERE enrollment_id = $1 AND module_id = $2 LIMIT 1`,
      [enrollmentId, moduleId],
    );
    return rows[0] ? mapModuleProgress(rows[0]) : null;
  }

  async getModuleProgressByEnrollment(
    enrollmentId: number,
  ): Promise<ModuleProgress[]> {
    const rows = await query<ModuleProgressRow>(
      `SELECT * FROM module_progress WHERE enrollment_id = $1`,
      [enrollmentId],
    );
    return rows.map(mapModuleProgress);
  }

  async markModuleComplete(
    enrollmentId: number,
    moduleId: number,
    score: number,
  ): Promise<ModuleProgress> {
    const rows = await query<ModuleProgressRow>(
      `INSERT INTO module_progress 
         (enrollment_id, module_id, completed, best_score, attempts_count, completed_at)
       VALUES ($1, $2, TRUE, $3, 1, NOW())
       ON CONFLICT (enrollment_id, module_id)
       DO UPDATE SET 
         completed = TRUE,
         best_score = GREATEST(module_progress.best_score, EXCLUDED.best_score),
         attempts_count = module_progress.attempts_count + 1,
         completed_at = NOW(),
         updated_at = NOW()
       RETURNING *`,
      [enrollmentId, moduleId, score],
    );
    return mapModuleProgress(rows[0]);
  }
}
