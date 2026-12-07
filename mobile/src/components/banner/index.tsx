import { StyleSheet, Text, View } from "react-native";
import { colors } from "@/constants/colors";

// Красная плашка с ошибкой внутри экрана
export default function Banner({ title, message }: { title: string; message?: string }) {
  return (
    <View style={styles.banner}>
      <Text style={styles.title}>{title}</Text>
      {message ? <Text style={styles.message}>{message}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  banner: { backgroundColor: colors.dangerSoft, borderRadius: 8, padding: 12, gap: 2 },
  title: { color: colors.danger, fontWeight: "700" },
  message: { color: colors.dangerText },
});
