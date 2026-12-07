export interface ErrorDetail {
  field?: string;
  questionId?: string;
  message: string;
}

// Ошибка с HTTP-статусом: бросаем её в маршруте, общий обработчик превратит её в ответ
export class ApiError extends Error {
  constructor(
    public status: number,
    public code: string,
    message: string,
    public details?: ErrorDetail[]
  ) {
    super(message);
  }
}
