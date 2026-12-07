import { Pressable, StyleSheet, Text, View } from "react-native";
import { colors } from "@/constants/colors";

interface Props {
  value?: number;
  onChange: (value: number) => void;
  max?: number;
}

// Выбор оценки звёздами (по умолчанию от 1 до 5)
export default function StarRating({ value, onChange, max = 5 }: Props) {
  return (
    <View style={styles.stars}>
      {Array.from({ length: max }, (_, i) => i + 1).map((n) => (
        <Pressable
          key={n}
          onPress={() => onChange(n)}
          hitSlop={6}
          accessibilityRole="button"
          accessibilityLabel={`Rate ${n} out of ${max}`}
        >
          <Text style={[styles.star, value !== undefined && n <= value && styles.active]}>★</Text>
        </Pressable>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  stars: { flexDirection: "row", gap: 8 },
  star: { fontSize: 38, color: colors.starOff },
  active: { color: colors.star },
});
