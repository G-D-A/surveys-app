type QuestionType = "text" | "single_choice" | "rating";

export interface Question {
  id: string;
  text: string;
  type: QuestionType;
  required: boolean;
  options?: string[]; // только для single_choice
}

export interface Survey {
  id: string;
  title: string;
  description: string;
  status: "draft" | "active" | "closed";
  questions: Question[];
}

// Один ответ на один вопрос: заполнено ровно одно поле, зависящее от типа вопроса
export interface Answer {
  questionId: string;
  value?: string; // text
  selectedOption?: string; // single_choice
  rating?: number; // rating, 1-5
}

// Результаты: сводка по каждому вопросу
export type QuestionResult =
  | {
      questionId: string;
      text: string;
      type: "single_choice";
      answered: number;
      options: { option: string; count: number }[];
    }
  | {
      questionId: string;
      text: string;
      type: "rating";
      answered: number;
      average: number | null;
      distribution: Record<"1" | "2" | "3" | "4" | "5", number>;
    }
  | { questionId: string; text: string; type: "text"; answered: number; answers: string[] };

export interface SurveyResults {
  surveyId: string;
  title: string;
  status: Survey["status"];
  totalResponses: number;
  questions: QuestionResult[];
}
