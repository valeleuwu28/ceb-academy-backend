import { Pool } from "pg";
import { env } from "./env.js";

export const pool = new Pool({
  connectionString: env.DATABASE_URL,
  max: 10,
  idleTimeoutMillis: 30_000,
  connectionTimeoutMillis: 10_000,
  ssl: {
    rejectUnauthorized: false, // Supabase requiere SSL
  },
  application_name: "ceb-formacion-backend",
});

pool.on("error", (err) => {
  console.error("Unexpected PostgreSQL error:", err);
});

export async function query<T = unknown>(
  text: string,
  params?: unknown[],
): Promise<T[]> {
  const start = Date.now();
  const result = await pool.query(text, params);
  if (env.NODE_ENV === "development") {
    const duration = Date.now() - start;
    console.log(`[db] ${duration}ms — ${text.split("\n")[0]}`);
  }
  return result.rows as T[];
}

export async function checkDbConnection(): Promise<boolean> {
  try {
    await pool.query("SELECT 1");
    return true;
  } catch (err) {
    console.error("DB connection failed:", err);
    return false;
  }
}
