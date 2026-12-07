interface ApiErrorDetail {
  field?: string;
  questionId?: string;
  message: string;
}

// Ошибка запроса с текстом, который можно показать пользователю
export class ApiError extends Error {
  constructor(
    message: string,
    public status?: number,
    public code?: string,
    public details?: ApiErrorDetail[]
  ) {
    super(message);
    this.name = "ApiError";
  }
}
