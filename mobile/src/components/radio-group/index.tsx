import { Pressable, StyleSheet, Text, View } from "react-native";
import { colors } from "@/constants/colors";

interface Props {
  options: string[];
  value?: string;
  onChange: (value: string) => void;
}

// Радиокнопки: выбран ровно один вариант
export default function RadioGroup({ options, value, onChange }: Props) {
  return (
    <View style={styles.options} accessibilityRole="radiogroup">
      {options.map((option) => {
        const selected = value === option;
        return (
          <Pressable
            key={option}
            style={styles.option}
            onPress={() => onChange(option)}
            accessibilityRole="radio"
            accessibilityState={{ selected }}
          >
            <View style={[styles.radio, selected && styles.radioSelected]}>
              {selected ? <View style={styles.dot} /> : null}
            </View>
            <Text style={styles.text}>{option}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  options: { gap: 4 },
  option: { flexDirection: "row", alignItems: "center", gap: 12, paddingVertical: 8 },
  radio: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 2,
    borderColor: colors.borderStrong,
    alignItems: "center",
    justifyContent: "center",
  },
  radioSelected: { borderColor: colors.primary },
  dot: { width: 12, height: 12, borderRadius: 6, backgroundColor: colors.primary },
  text: { fontSize: 16, color: colors.text },
});
