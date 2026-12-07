import { QueryClientProvider } from "@tanstack/react-query";
import { StatusBar } from "expo-status-bar";
import type { ReactNode } from "react";
import { queryClient } from "@/features/api";
import { ToastHost } from "@/features/toast";

// Все глобальные провайдеры и слушатели собраны здесь.
// Новый провайдер добавляется в одном месте и подхватывается всеми экранами
export default function Providers({ children }: { children: ReactNode }) {
  return (
    <QueryClientProvider client={queryClient}>
      <StatusBar style="auto" />
      {children}
      {/* Тосты поверх всех экранов */}
      <ToastHost />
    </QueryClientProvider>
  );
}
