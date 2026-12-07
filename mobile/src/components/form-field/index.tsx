import type { ReactNode } from "react";
import { StyleSheet, Text, View } from "react-native";
import { colors } from "@/constants/colors";

interface Props {
  label: string;
  required?: boolean;
  error?: string;
  children: ReactNode;
}

// Обёртка поля формы: подпись, звёздочка обязательности и сообщение об ошибке
export default function FormField({ label, required, error, children }: Props) {
  return (
    <View style={styles.field}>
      <Text style={styles.label}>
        {label}
        {required ? <Text style={styles.required}> *</Text> : null}
      </Text>
      {children}
      {error ? <Text style={styles.error}>{error}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  field: { gap: 8, backgroundColor: colors.surface, borderRadius: 12, padding: 16 },
  label: { fontSize: 16, fontWeight: "600", color: colors.text },
  required: { color: colors.danger },
  error: { color: colors.danger, fontSize: 14 },
});
