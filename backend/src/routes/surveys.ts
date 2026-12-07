import { Router } from "express";
import { ApiError } from "../errors";
import { submitResponse } from "../services/response.service";
import { getSurveyResults } from "../services/results.service";
import { listActiveSurveys } from "../services/survey.service";
import { submitResponseSchema, zodDetails } from "../validation";

// Роуты отвечают только за HTTP: достать данные из запроса, вызвать сервис, отправить ответ.
// Вся бизнес-логика и работа с БД лежит в services/
export const surveysRouter = Router();

// GET /surveys: список активных опросов вместе с вопросами
surveysRouter.get("/", async (_req, res) => {
  res.json(await listActiveSurveys());
});

// GET /surveys/:id/results: сводка по ответам (для active и closed)
surveysRouter.get("/:id/results", async (req, res) => {
  res.json(await getSurveyResults(req.params.id));
});

// POST /surveys/:id/responses: отправить ответы на опрос
surveysRouter.post("/:id/responses", async (req, res) => {
  // Кто отправляет (авторизации нет, пользователь передаёт случайный id)
  const userId = req.header("x-user-id")?.trim();
  if (!userId || userId.length > 100) {
    throw new ApiError(400, "missing_user_id", "Header X-User-Id is required (max 100 chars)");
  }

  // Форма тела запроса
  const parsed = submitResponseSchema.safeParse(req.body);
  if (!parsed.success) {
    throw new ApiError(400, "validation_error", "Invalid request body", zodDetails(parsed.error));
  }
  if (parsed.data.surveyId !== undefined && parsed.data.surveyId !== req.params.id) {
    throw new ApiError(400, "validation_error", "Invalid request body", [
      { field: "surveyId", message: "surveyId does not match the survey in the URL" },
    ]);
  }

  const saved = await submitResponse(req.params.id, userId, parsed.data.answers);
  res.status(201).json(saved);
});
