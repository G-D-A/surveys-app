// Публичный интерфейс фичи «опросы»: всё остальное внутри папки
export { useSurveys, useSurvey, useSurveyResults, useSubmitResponse } from "./hooks";
export { useSurveyForm } from "./use-survey-form";
export { default as SurveyCard } from "./components/survey-card";
export { default as QuestionField } from "./components/question-field";
export { default as QuestionSummary } from "./components/question-summary";
export type { Survey } from "./types";
