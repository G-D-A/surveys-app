import { Platform } from "react-native";
import { ApiError } from "./errors";

// Адрес бэкенда. Можно переопределить через EXPO_PUBLIC_API_URL (см. mobile/.env.example)
// iOS-симулятор видит компьютер как localhost, Android-эмулятор как 10.0.2.2
const DEFAULT_URL = Platform.OS === "android" ? "http://10.0.2.2:3000" : "http://localhost:3000";
const API_URL = process.env.EXPO_PUBLIC_API_URL ?? DEFAULT_URL;

const TIMEOUT_MS = 10_000;

// Единственное место, которое общается с бэкендом
export async function request<T>(
  path: string,
  options: { method?: "GET" | "POST"; body?: unknown; userId?: string } = {}
): Promise<T> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);

  let res: Response;
  try {
    res = await fetch(`${API_URL}${path}`, {
      method: options.method ?? "GET",
      headers: {
        "Content-Type": "application/json",
        ...(options.userId ? { "X-User-Id": options.userId } : {}),
      },
      body: options.body === undefined ? undefined : JSON.stringify(options.body),
      signal: controller.signal,
    });
  } catch (e) {
    // Нет сети, сервер выключен или превышено время ожидания
    const timedOut = e instanceof Error && e.name === "AbortError";
    throw new ApiError(
      timedOut
        ? "The server took too long to respond. Please try again."
        : "Cannot reach the server. Check your connection and try again."
    );
  } finally {
    clearTimeout(timer);
  }

  const data = await res.json().catch(() => undefined);

  if (!res.ok) {
    // Бэкенд всегда отвечает {error: {code, message, details}}
    const err = data?.error;
    throw new ApiError(err?.message ?? `Request failed (${res.status})`, res.status, err?.code, err?.details);
  }
  // Успешный статус, но тело не JSON: по этому адресу отвечает не наш бэкенд
  if (data === undefined) {
    throw new ApiError("Unexpected response from the server. Please try again.", res.status);
  }
  return data as T;
}
