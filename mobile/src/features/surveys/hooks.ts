import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useUserId } from "@/features/session";
import { fetchResults, fetchSurveys, submitResponse } from "./api";
import type { Answer } from "./types";

// Ключи кэша TanStack Query в одном месте
const surveyKeys = {
  all: ["surveys"] as const,
  results: (surveyId: string) => ["results", surveyId] as const,
};

// Список активных опросов (вопросы приходят вместе с ними)
export function useSurveys() {
  return useQuery({ queryKey: surveyKeys.all, queryFn: fetchSurveys });
}

// Один опрос: берём из того же кэша, что и список, отдельный запрос не нужен
export function useSurvey(surveyId: string) {
  const query = useSurveys();
  return { ...query, survey: query.data?.find((s) => s.id === surveyId) };
}

export function useSurveyResults(surveyId: string) {
  return useQuery({
    queryKey: surveyKeys.results(surveyId),
    queryFn: () => fetchResults(surveyId),
  });
}

// Отправка ответа. После успеха результаты этого опроса считаются устаревшими
export function useSubmitResponse(surveyId: string) {
  const userId = useUserId();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (answers: Answer[]) => submitResponse(surveyId, userId, answers),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: surveyKeys.results(surveyId) }),
  });
}
