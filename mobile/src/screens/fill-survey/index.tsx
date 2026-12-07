import { router, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import Spinner from "@/components/spinner";
import StateView from "@/components/state-view";
import { useSurvey } from "@/features/surveys";
import SurveyForm from "./survey-form";

// Экран заполнения: загружает опрос и показывает форму
export default function FillSurveyScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { survey: found, data, isPending, isError, error, refetch } = useSurvey(id);

  // Запоминаем опрос, как только он загрузился: фоновое обновление списка не должно убирать
  // форму с уже введёнными ответами. Если опрос тем временем закрыли, сервер ответит 409 при отправке
  const [survey, setSurvey] = useState(found);
  if (found && !survey) setSurvey(found);

  if (isPending) return <Spinner />;

  if (isError && !data) {
    return (
      <StateView
        tone="error"
        title="Couldn't load the survey"
        message={error.message}
        actionLabel="Try again"
        onAction={() => refetch()}
      />
    );
  }

  if (!survey) {
    return (
      <StateView
        title="Survey not available"
        message="It may have been closed. Go back and refresh the list."
        actionLabel="Back to surveys"
        onAction={() => (router.canGoBack() ? router.back() : router.replace("/"))}
      />
    );
  }

  return <SurveyForm survey={survey} />;
}
