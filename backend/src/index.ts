import "dotenv/config";
import express, { type ErrorRequestHandler } from "express";
import cors from "cors";
import { ApiError } from "./errors";
import { surveysRouter } from "./routes/surveys";

const app = express();

app.use(cors());
// Лимит с запасом под максимум схемы: 100 ответов по 2000 символов (кириллица — 2 байта на символ)
app.use(express.json({ limit: "512kb" }));

// Служебный маршрут: проверить, что сервер жив
app.get("/health", (_req, res) => {
  res.json({ status: "ok" });
});

app.use("/surveys", surveysRouter);

// Неизвестный маршрут
app.use((_req, res) => {
  res.status(404).json({ error: { code: "not_found", message: "Route not found" } });
});

// Общий обработчик ошибок
const errorHandler: ErrorRequestHandler = (err, _req, res, _next) => {
  // Наши ожидаемые ошибки (валидация, 404, 409...)
  if (err instanceof ApiError) {
    res.status(err.status).json({
      error: { code: err.code, message: err.message, details: err.details },
    });
    return;
  }
  // Ошибки разбора запроса от Express/body-parser (битый JSON, слишком большое тело,
  // неподдерживаемая кодировка, битый %-код в URL): у них уже есть 4xx-статус
  if (typeof err?.status === "number" && err.status >= 400 && err.status < 500) {
    if (err.type === "entity.parse.failed") {
      res
        .status(err.status)
        .json({ error: { code: "invalid_json", message: "Request body is not valid JSON" } });
      return;
    }
    if (err.type === "entity.too.large") {
      res
        .status(err.status)
        .json({ error: { code: "payload_too_large", message: "Request body is too large" } });
      return;
    }
    // Остальное (кодировка, битый %-код): внутренний текст ошибки клиенту не отдаём, только в лог
    console.warn("Bad request:", err.message);
    res
      .status(err.status)
      .json({ error: { code: "bad_request", message: "Request could not be processed" } });
    return;
  }
  // Всё остальное: неожиданная ошибка, детали только в логе
  console.error(err);
  res
    .status(500)
    .json({ error: { code: "internal_error", message: "Something went wrong" } });
};
app.use(errorHandler);

const port = Number(process.env.PORT) || 3000;

// Express 5 передаёт ошибку запуска (например, порт занят) в этот callback
app.listen(port, (error) => {
  if (error) {
    console.error(`Failed to start server on port ${port}: ${error.message}`);
    process.exit(1);
  }
  console.log(`Server listening on http://localhost:${port}`);
});
