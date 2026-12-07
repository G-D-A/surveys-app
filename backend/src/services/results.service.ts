import { pool } from "../db";
import type { Answer, Question } from "../types";
import { getVisibleSurvey } from "./survey.service";

type QuestionResult =
  | { questionId: string; text: string; type: "single_choice"; answered: number;
      options: { option: string; count: number }[] }
  | { questionId: string; text: string; type: "rating"; answered: number;
      average: number | null; distribution: Record<"1" | "2" | "3" | "4" | "5", number> }
  | { questionId: string; text: string; type: "text"; answered: number; answers: string[] };

// Собираем сводку по каждому вопросу из всех ответов опроса
export function aggregateResults(questions: Question[], responses: Answer[][]): QuestionResult[] {
  return questions.map((q): QuestionResult => {
    // Все ответы пользователей именно на этот вопрос
    const given = responses
      .map((answers) => answers.find((a) => a.questionId === q.id))
      .filter((a): a is Answer => a !== undefined);

    if (q.type === "single_choice") {
      // Сначала все варианты с нулём, чтобы в результатах были и варианты без голосов
      const counts = new Map((q.options ?? []).map((o) => [o, 0]));
      for (const a of given) {
        if (a.selectedOption !== undefined && counts.has(a.selectedOption)) {
          counts.set(a.selectedOption, counts.get(a.selectedOption)! + 1);
        }
      }
      return {
        questionId: q.id,
        text: q.text,
        type: "single_choice",
        answered: [...counts.values()].reduce((sum, n) => sum + n, 0),
        options: [...counts].map(([option, count]) => ({ option, count })),
      };
    }

    if (q.type === "rating") {
      const distribution = { "1": 0, "2": 0, "3": 0, "4": 0, "5": 0 };
      const ratings = given
        .map((a) => a.rating)
        .filter((r): r is number => typeof r === "number" && r >= 1 && r <= 5);
      for (const r of ratings) distribution[String(r) as keyof typeof distribution]++;
      const average =
        ratings.length === 0
          ? null
          : Math.round((ratings.reduce((s, r) => s + r, 0) * 100) / ratings.length) / 100;
      return {
        questionId: q.id,
        text: q.text,
        type: "rating",
        answered: ratings.length,
        average,
        distribution,
      };
    }

    // text: пустые строки (пропущенный необязательный вопрос) не показываем
    const answers = given.map((a) => a.value?.trim() ?? "").filter((v) => v !== "");
    return { questionId: q.id, text: q.text, type: "text", answered: answers.length, answers };
  });
}

// Результаты опроса (для active и closed): читаем ответы из БД и считаем сводку
export async function getSurveyResults(surveyId: string) {
  const survey = await getVisibleSurvey(surveyId);

  const { rows } = await pool.query(
    `SELECT answers FROM responses WHERE survey_id = $1 ORDER BY created_at, id`,
    [survey.id]
  );
  const all = rows.map((r) => r.answers as Answer[]);

  return {
    surveyId: survey.id,
    title: survey.title,
    status: survey.status,
    totalResponses: all.length,
    questions: aggregateResults(survey.questions, all),
  };
}
