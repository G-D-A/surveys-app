import AsyncStorage from "@react-native-async-storage/async-storage";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

function generateUserId() {
  return `user_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 10)}`;
}

// Сессия без авторизации: случайный id создаётся один раз при первом запуске приложения
// и хранится в локальном хранилище (AsyncStorage, на web это localStorage),
// поэтому не меняется после перезапуска. Отправляется в заголовке X-User-Id
const useSessionStore = create<{ userId: string }>()(
  persist(() => ({ userId: generateUserId() }), {
    name: "session",
    storage: createJSONStorage(() => AsyncStorage),
    // persist пишет в хранилище только при изменении состояния, а сгенерированный при первом
    // запуске id не «изменение»: после загрузки из хранилища явно сохраняем текущий id
    onRehydrateStorage: () => (state) => {
      if (state) useSessionStore.setState({ userId: state.userId });
    },
  })
);

export const useUserId = () => useSessionStore((s) => s.userId);
