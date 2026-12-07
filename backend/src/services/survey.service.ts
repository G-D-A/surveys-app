import { pool } from "../db";
import { ApiError } from "../errors";
import type { Survey } from "../types";

// Активные опросы с вопросами (для списка в приложении)
export async function listActiveSurveys(): Promise<Survey[]> {
  const { rows } = await pool.query(
    `SELECT id, title, description, status, questions
     FROM surveys
     WHERE status = 'active'
     ORDER BY created_at, id`
  );
  // Колонка jsonb приходит из pg уже как JS-массив, парсить вручную не нужно
  return rows as Survey[];
}

// Опрос, который видят пользователи: черновик для них «не существует»
export async function getVisibleSurvey(id: string): Promise<Survey> {
  // id с символом \u0000 не может существовать, а PostgreSQL на нём падает с ошибкой
  if (id.includes("\u0000")) {
    throw new ApiError(404, "survey_not_found", "Survey not found");
  }
  const { rows } = await pool.query(
    `SELECT id, title, description, status, questions FROM surveys WHERE id = $1`,
    [id]
  );
  const survey = rows[0] as Survey | undefined;
  if (!survey || survey.status === "draft") {
    throw new ApiError(404, "survey_not_found", "Survey not found");
  }
  return survey;
}
