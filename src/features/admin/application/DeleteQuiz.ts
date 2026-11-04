import { query } from "@shared/config/db.js";

export function makeDeleteQuiz() {
  return async (quizId: number): Promise<void> => {
    // Primero borrar intentos y respuestas por FK
    await query(
      `DELETE FROM quiz_answers 
       WHERE quiz_attempt_id IN (
         SELECT id FROM quiz_attempts WHERE quiz_id = $1
       )`,
      [quizId],
    );
    await query(`DELETE FROM quiz_attempts WHERE quiz_id = $1`, [quizId]);
    await query(
      `DELETE FROM question_options 
       WHERE question_id IN (
         SELECT id FROM questions WHERE quiz_id = $1
       )`,
      [quizId],
    );
    await query(`DELETE FROM questions WHERE quiz_id = $1`, [quizId]);
    await query(`DELETE FROM quizzes WHERE id = $1`, [quizId]);
  };
}
