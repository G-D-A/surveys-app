import { StyleSheet, View } from "react-native";
import { colors } from "@/constants/colors";

// Горизонтальная полоска, percent от 0 до 100
export default function ProgressBar({ percent }: { percent: number }) {
  const width = Math.max(0, Math.min(100, percent));
  return (
    <View style={styles.track}>
      <View style={[styles.fill, { width: `${width}%` }]} />
    </View>
  );
}

const styles = StyleSheet.create({
  track: { height: 10, borderRadius: 5, backgroundColor: colors.track, overflow: "hidden" },
  fill: { height: 10, borderRadius: 5, backgroundColor: colors.primary },
});
