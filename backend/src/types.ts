type SurveyStatus = "draft" | "active" | "closed";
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
  status: SurveyStatus;
  questions: Question[];
}

// Один ответ на один вопрос. Заполнено ровно одно поле, зависящее от типа вопроса
export interface Answer {
  questionId: string;
  value?: string; // text
  selectedOption?: string; // single_choice
  rating?: number; // rating, 1-5
}
