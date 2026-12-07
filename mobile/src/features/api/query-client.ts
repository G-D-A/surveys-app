import { QueryClient } from "@tanstack/react-query";
import { ApiError } from "./errors";

// Один клиент на всё приложение: хранит кэш запросов
export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      // Ошибки 4xx (например, опрос не найден) повторять бессмысленно; сеть и 5xx пробуем ещё раз
      retry: (failureCount, error) => {
        if (error instanceof ApiError && error.status !== undefined && error.status < 500) return false;
        return failureCount < 1;
      },
    },
  },
});
