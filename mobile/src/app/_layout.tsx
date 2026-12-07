import { Stack } from "expo-router";
import Root from "@/root";
import { colors } from "@/constants/colors";

// Корневая раскладка: провайдеры живут в src/root, здесь только структура навигации
export default function RootLayout() {
  return (
    <Root>
      <Stack screenOptions={{ contentStyle: { backgroundColor: colors.background } }}>
        <Stack.Screen name="index" options={{ title: "Surveys" }} />
        <Stack.Screen name="survey/[id]" options={{ title: "Survey" }} />
        <Stack.Screen name="results/[id]" options={{ title: "Results" }} />
      </Stack>
    </Root>
  );
}
