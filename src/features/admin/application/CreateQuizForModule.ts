import { query } from "@shared/config/db.js";
import { DomainError } from "@core/domain/errors/DomainError.js";

export interface CreateQuizInput {
  moduleId: number;
  title: string;
  description?: string;
  passingScore?: number;
}

export function makeCreateQuizForModule() {
  return async (input: CreateQuizInput): Promise<{ id: number }> => {
    // Verificar que no exista ya
    const existing = await query<{ id: number }>(
      `SELECT id FROM quizzes WHERE module_id = $1`,
      [input.moduleId],
    );
    if (existing[0]) {
      throw new DomainError("Este módulo ya tiene un quiz", 409, "QUIZ_EXISTS");
    }

    const [row] = await query<{ id: number }>(
      `INSERT INTO quizzes (module_id, title, description, passing_score)
       VALUES ($1, $2, $3, $4)
       RETURNING id`,
      [
        input.moduleId,
        input.title,
        input.description ?? null,
        input.passingScore ?? 60,
      ],
    );

    return { id: Number(row.id) };
  };
}
