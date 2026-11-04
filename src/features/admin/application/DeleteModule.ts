import { query } from "@shared/config/db.js";

export function makeDeleteModule() {
  return async (moduleId: number): Promise<void> => {
    await query(`UPDATE modules SET deleted_at = NOW() WHERE id = $1`, [
      moduleId,
    ]);
    // Reordenar los módulos restantes
    await query(
      `WITH ordered AS (
         SELECT id, ROW_NUMBER() OVER (ORDER BY order_number) AS new_order
         FROM modules WHERE deleted_at IS NULL
       )
       UPDATE modules m SET order_number = o.new_order
       FROM ordered o WHERE m.id = o.id`,
      [],
    );
  };
}
