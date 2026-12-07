import { pool } from "../db";
import { ApiError } from "../errors";
import type { Answer } from "../types";
import { validateAnswers } from "../validation";
import { getVisibleSurvey } from "./survey.service";

// Принять ответ пользователя на опрос: проверить правила и сохранить
export async function submitResponse(surveyId: string, userId: string, answers: Answer[]) {
  // 1. Опрос существует и принимает ответы
  const survey = await getVisibleSurvey(surveyId);
  if (survey.status === "closed") {
    throw new ApiError(409, "survey_closed", "This survey no longer accepts responses");
  }

  // 2. Ответы соответствуют вопросам этого опроса
  const errors = validateAnswers(survey.questions, answers);
  if (errors.length > 0) {
    throw new ApiError(400, "validation_error", "Answers do not match the survey", errors);
  }

  // 3. Сохраняем
  const { rows } = await pool.query(
    `INSERT INTO responses (survey_id, user_id, answers)
     VALUES ($1, $2, $3)
     RETURNING id, survey_id, user_id, created_at`,
    [survey.id, userId, JSON.stringify(answers)]
  );

  return {
    id: rows[0].id as number,
    surveyId: rows[0].survey_id as string,
    userId: rows[0].user_id as string,
    createdAt: rows[0].created_at as Date,
  };
}
