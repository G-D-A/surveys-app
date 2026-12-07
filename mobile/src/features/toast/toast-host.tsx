import { useEffect, useRef } from "react";
import { Animated, Pressable, StyleSheet, Text } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { colors } from "@/constants/colors";
import { useToastStore } from "./store";

const VISIBLE_MS = 3000;

// Рисует текущее сообщение из хранилища и скрывает его через пару секунд.
// Монтируется один раз в root, поэтому переживает переходы между экранами
export default function ToastHost() {
  const toast = useToastStore((s) => s.toast);
  const hide = useToastStore((s) => s.hide);
  const insets = useSafeAreaInsets();
  const opacity = useRef(new Animated.Value(0)).current;

  // Новое сообщение (новый id): плавно показываем и ставим таймер на скрытие
  useEffect(() => {
    if (!toast) return;
    opacity.setValue(0);
    Animated.timing(opacity, { toValue: 1, duration: 200, useNativeDriver: true }).start();

    const timer = setTimeout(() => {
      Animated.timing(opacity, { toValue: 0, duration: 250, useNativeDriver: true }).start(
        ({ finished }) => finished && hide()
      );
    }, VISIBLE_MS);

    return () => clearTimeout(timer);
  }, [toast?.id]);

  if (!toast) return null;

  return (
    <Animated.View style={[styles.wrapper, { bottom: insets.bottom + 24, opacity }]} pointerEvents="box-none">
      <Pressable
        onPress={hide}
        style={[styles.toast, styles.success]}
        accessibilityRole="alert"
      >
        <Text style={styles.text}>{toast.message}</Text>
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  wrapper: { position: "absolute", left: 16, right: 16, alignItems: "center" },
  toast: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 10,
    shadowColor: colors.shadow,
    shadowOpacity: 0.2,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 3 },
    elevation: 4,
  },
  success: { backgroundColor: colors.success },
  text: { color: colors.onPrimary, fontSize: 15, fontWeight: "600", textAlign: "center" },
});
