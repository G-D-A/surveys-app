import { request } from "@/features/api";
import type { Answer, Survey, SurveyResults } from "./types";

export const fetchSurveys = () => request<Survey[]>("/surveys");

export const fetchResults = (surveyId: string) =>
  request<SurveyResults>(`/surveys/${encodeURIComponent(surveyId)}/results`);

export const submitResponse = (surveyId: string, userId: string, answers: Answer[]) =>
  request<{ id: number; surveyId: string; userId: string; createdAt: string }>(
    `/surveys/${encodeURIComponent(surveyId)}/responses`,
    { method: "POST", userId, body: { answers } }
  );
