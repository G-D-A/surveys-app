import { z } from "zod";
import type { Answer, Question } from "./types";

// Значения формы: ключ это id вопроса
export type FormValues = Record<string, string | number | undefined>;

// Схема zod строится из вопросов конкретного опроса
export function buildSchema(questions: Question[]) {
  const shape: Record<string, z.ZodType> = {};

  for (const q of questions) {
    if (q.type === "text") {
      const base = z.string().trim().max(2000, "Maximum 2000 characters");
      shape[q.id] = q.required ? base.min(1, "This question is required") : base;
    } else if (q.type === "single_choice") {
      const required = "Please choose an option";
      const base = z.string({ error: required }).refine((v) => q.options?.includes(v), {
        error: "Please choose one of the options",
      });
      shape[q.id] = q.required ? base : base.optional();
    } else {
      // rating: оценка от 1 до 5
      const base = z.number({ error: "Please choose a rating" }).int().min(1).max(5);
      shape[q.id] = q.required ? base : base.optional();
    }
  }
  return z.object(shape);
}

export function defaultValues(questions: Question[]): FormValues {
  const values: FormValues = {};
  for (const q of questions) values[q.id] = q.type === "text" ? "" : undefined;
  return values;
}

// Значения формы -> тело запроса. Пустые необязательные вопросы не отправляем
export function toAnswers(questions: Question[], values: FormValues): Answer[] {
  const answers: Answer[] = [];
  for (const q of questions) {
    const v = values[q.id];
    if (q.type === "text") {
      const text = typeof v === "string" ? v.trim() : "";
      if (text) answers.push({ questionId: q.id, value: text });
    } else if (q.type === "single_choice") {
      if (typeof v === "string" && v) answers.push({ questionId: q.id, selectedOption: v });
    } else if (typeof v === "number") {
      answers.push({ questionId: q.id, rating: v });
    }
  }
  return answers;
}
