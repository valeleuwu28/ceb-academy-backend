import { query } from "@shared/config/db.js";

export function makeDeleteLesson() {
  return async (lessonId: number): Promise<void> => {
    await query(`UPDATE lessons SET deleted_at = NOW() WHERE id = $1`, [
      lessonId,
    ]);
    // Reordenar lecciones del mismo módulo
    await query(
      `WITH ordered AS (
         SELECT id, module_id, ROW_NUMBER() OVER (PARTITION BY module_id ORDER BY order_number) AS new_order
         FROM lessons WHERE deleted_at IS NULL
       )
       UPDATE lessons l SET order_number = o.new_order
       FROM ordered o WHERE l.id = o.id`,
      [],
    );
  };
}
