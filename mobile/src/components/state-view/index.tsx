import { StyleSheet, Text, View } from "react-native";
import { colors } from "@/constants/colors";
import Button from "@/components/button";

interface Props {
  title: string;
  message?: string;
  actionLabel?: string;
  onAction?: () => void;
  tone?: "neutral" | "error";
}

// Состояния «пусто» и «ошибка»: заголовок, пояснение и необязательная кнопка
export default function StateView({ title, message, actionLabel, onAction, tone = "neutral" }: Props) {
  return (
    <View style={styles.container}>
      <Text style={[styles.title, tone === "error" && styles.errorTitle]}>{title}</Text>
      {message ? <Text style={styles.message}>{message}</Text> : null}
      {actionLabel && onAction ? (
        <Button title={actionLabel} onPress={onAction} style={styles.button} />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: "center", justifyContent: "center", padding: 24, gap: 8 },
  title: { fontSize: 18, fontWeight: "600", color: colors.text, textAlign: "center" },
  errorTitle: { color: colors.danger },
  message: { fontSize: 15, color: colors.textSubtle, textAlign: "center" },
  button: { marginTop: 12, paddingHorizontal: 20 },
});
