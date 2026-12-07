import { z } from "zod";
import type { ErrorDetail } from "./errors";
import type { Answer, Question } from "./types";

// ---------- Схема опроса (проверяем данные при сиде) ----------

export const questionSchema = z
  .object({
    id: z.string().min(1),
    text: z.string().min(1),
    type: z.enum(["text", "single_choice", "rating"]),
    required: z.boolean(),
    options: z.array(z.string().min(1)).optional(),
  })
  .superRefine((q, ctx) => {
    if (q.type === "single_choice") {
      // Правило ТЗ: у single_choice должны быть варианты
      if (!q.options || q.options.length < 2) {
        ctx.addIssue({
          code: "custom",
          message: `single_choice question "${q.id}" must have at least 2 options`,
        });
      } else if (new Set(q.options).size !== q.options.length) {
        ctx.addIssue({ code: "custom", message: `options of "${q.id}" must be unique` });
      }
    } else if (q.options) {
      ctx.addIssue({
        code: "custom",
        message: `only single_choice questions can have options ("${q.id}")`,
      });
    }
  });

export const surveySchema = z
  .object({
    id: z.string().min(1),
    title: z.string().min(1),
    description: z.string(),
    status: z.enum(["draft", "active", "closed"]),
    questions: z.array(questionSchema).min(1),
  })
  .superRefine((s, ctx) => {
    const ids = s.questions.map((q) => q.id);
    if (new Set(ids).size !== ids.length) {
      ctx.addIssue({ code: "custom", message: `question ids must be unique in "${s.id}"` });
    }
  });

// ---------- Схема тела запроса POST /surveys/:id/responses ----------

// PostgreSQL не умеет хранить символ \u0000 и одиночные суррогаты (обрезанный эмодзи) в тексте/jsonb: отклоняем их сразу, а не получаем 500
const safeString = () => z.string().regex(/^[^\u0000\p{Cs}]*$/u, "Null characters and broken emoji are not allowed");

const answerSchema = z.strictObject({
  questionId: safeString().min(1),
  value: safeString().max(2000).optional(),
  selectedOption: safeString().optional(),
  // Правило ТЗ: оценка строго от 1 до 5
  rating: z.number().int().min(1).max(5).optional(),
});

export const submitResponseSchema = z.strictObject({
  // Как в примере из ТЗ: surveyId можно передать и в теле, он должен совпадать с :id в пути
  surveyId: z.string().optional(),
  answers: z.array(answerSchema).max(100),
});

// Превращаем ошибки zod в понятный список
export function zodDetails(error: z.ZodError): ErrorDetail[] {
  return error.issues.map((i) => ({
    field: i.path.join(".") || undefined,
    message: i.message,
  }));
}

// ---------- Проверка ответов против реальных вопросов опроса ----------

export function validateAnswers(questions: Question[], answers: Answer[]): ErrorDetail[] {
  const errors: ErrorDetail[] = [];
  const byId = new Map(questions.map((q) => [q.id, q]));
  const seen = new Set<string>();

  for (const a of answers) {
    const q = byId.get(a.questionId);

    // Ответ на вопрос, которого нет в опросе
    if (!q) {
      errors.push({ questionId: a.questionId, message: "Unknown question" });
      continue;
    }
    // Два ответа на один вопрос
    if (seen.has(q.id)) {
      errors.push({ questionId: q.id, message: "Duplicate answer for this question" });
      continue;
    }
    seen.add(q.id);

    // Заполнено должно быть только то поле, которое соответствует типу вопроса
    const filled = (["value", "selectedOption", "rating"] as const).filter(
      (k) => a[k] !== undefined
    );

    // Ответ без значения: пропущенный вопрос просто не отправляют
    if (filled.length === 0) {
      errors.push({ questionId: q.id, message: "Answer has no value" });
      continue;
    }

    if (q.type === "text") {
      if (filled.some((k) => k !== "value")) {
        errors.push({ questionId: q.id, message: 'Text question expects only "value"' });
      }
    } else if (q.type === "single_choice") {
      if (filled.some((k) => k !== "selectedOption")) {
        errors.push({
          questionId: q.id,
          message: 'Single choice question expects only "selectedOption"',
        });
      } else if (a.selectedOption !== undefined && !q.options?.includes(a.selectedOption)) {
        errors.push({
          questionId: q.id,
          message: `"${a.selectedOption}" is not one of the options: ${q.options?.join(", ")}`,
        });
      }
    } else if (q.type === "rating") {
      if (filled.some((k) => k !== "rating")) {
        errors.push({ questionId: q.id, message: 'Rating question expects only "rating"' });
      }
    }
  }

  // Каждый обязательный вопрос должен быть отвечен непустым значением
  for (const q of questions) {
    if (!q.required) continue;
    // У вопроса уже есть ошибка (не то поле, пустой ответ): «обязательный» к ней не добавляем
    if (errors.some((e) => e.questionId === q.id)) continue;
    const a = answers.find((x) => x.questionId === q.id);
    const answered =
      !!a &&
      (q.type === "text"
        ? !!a.value?.trim()
        : q.type === "single_choice"
          ? a.selectedOption !== undefined
          : a.rating !== undefined);
    if (!answered) {
      errors.push({ questionId: q.id, message: "This question is required" });
    }
  }

  return errors;
}
