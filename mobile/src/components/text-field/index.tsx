import { StyleSheet, TextInput } from "react-native";
import { colors } from "@/constants/colors";

interface Props {
  value: string;
  onChangeText: (value: string) => void;
  onBlur?: () => void;
  hasError?: boolean;
  placeholder?: string;
  maxLength?: number;
}

// Многострочное текстовое поле
export default function TextField({ value, onChangeText, onBlur, hasError, placeholder, maxLength }: Props) {
  return (
    <TextInput
      style={[styles.input, hasError && styles.error]}
      value={value}
      onChangeText={onChangeText}
      onBlur={onBlur}
      placeholder={placeholder}
      maxLength={maxLength}
      multiline
    />
  );
}

const styles = StyleSheet.create({
  input: {
    minHeight: 44,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 16,
  },
  error: { borderColor: colors.danger },
});
