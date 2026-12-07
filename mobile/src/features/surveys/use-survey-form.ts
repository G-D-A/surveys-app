import { zodResolver } from "@hookform/resolvers/zod";
import { useMemo, useRef } from "react";
import { useForm, type Resolver } from "react-hook-form";
import { ApiError } from "@/features/api";
import { buildSchema, defaultValues, toAnswers, type FormValues } from "./form";
import { useSubmitResponse } from "./hooks";
import type { Survey } from "./types";

// Вся логика формы опроса: валидация (zod), отправка и подсветка ошибок сервера.
// Экран получает готовые control / errors / submit и только рисует их
export function useSurveyForm(survey: Survey, options: { onSubmitted: () => void }) {
  const schema = useMemo(() => buildSchema(survey.questions), [survey]);
  const form = useForm<FormValues>({
    resolver: zodResolver(schema) as unknown as Resolver<FormValues>,
    defaultValues: defaultValues(survey.questions),
  });
  const mutation = useSubmitResponse(survey.id);
  // isPending обновится только после перерисовки, а handleSubmit асинхронный: без флага быстрое двойное нажатие шлёт два запроса
  const sending = useRef(false);

  const submit = form.handleSubmit((values) => {
    if (sending.current) return;
    sending.current = true;
    mutation.mutate(toAnswers(survey.questions, values), {
      onSuccess: options.onSubmitted,
      onError: (err) => {
        sending.current = false;
        // Если сервер указал на конкретные вопросы, подсвечиваем их
        if (err instanceof ApiError) {
          for (const d of err.details ?? []) {
            if (d.questionId) form.setError(d.questionId, { message: d.message });
          }
        }
      },
    });
  });

  return {
    control: form.control,
    errors: form.formState.errors,
    submit: () => void submit(),
    isSubmitting: mutation.isPending,
    submitError: mutation.error?.message,
  };
}
