import { query } from "@shared/config/db.js";

export function makeGetSections() {
  return async () => {
    const sections = await query<{ id: number; name: string; slug: string }>(
      `SELECT id, name, slug FROM sections ORDER BY id ASC`,
    );
    return sections;
  };
}
