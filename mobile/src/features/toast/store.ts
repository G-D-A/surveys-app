import { create } from "zustand";

interface ToastMessage {
  id: number;
  message: string;
  type: "success";
}

interface ToastState {
  toast: ToastMessage | null;
  show: (message: string, type?: ToastMessage["type"]) => void;
  hide: () => void;
}

export const useToastStore = create<ToastState>()((set) => ({
  toast: null,
  show: (message, type = "success") => set({ toast: { id: Date.now(), message, type } }),
  hide: () => set({ toast: null }),
}));

// Хук для экранов и фич: toast.show("Готово")
export function useToast() {
  const show = useToastStore((s) => s.show);
  return { show };
}
