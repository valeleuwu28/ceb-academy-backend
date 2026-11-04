import { query } from "@shared/config/db.js";

export interface ReorderModulesInput {
  courseId: number;
  orderedIds: number[];
}

export function makeReorderModules() {
  return async (input: ReorderModulesInput): Promise<void> => {
    for (let i = 0; i < input.orderedIds.length; i++) {
      await query(
        `UPDATE modules SET order_number = $2 WHERE id = $1 AND course_id = $3`,
        [input.orderedIds[i], i + 1, input.courseId],
      );
    }
  };
}
