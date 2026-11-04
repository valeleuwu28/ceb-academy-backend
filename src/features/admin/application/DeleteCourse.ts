import { query } from "@shared/config/db.js";

export function makeDeleteCourse() {
  return async (courseId: number): Promise<void> => {
    // Soft delete
    await query(`UPDATE courses SET deleted_at = NOW() WHERE id = $1`, [
      courseId,
    ]);
  };
}
