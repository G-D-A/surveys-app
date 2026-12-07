import { ActivityIndicator, StyleSheet, View } from "react-native";

// Индикатор загрузки по центру экрана
export default function Spinner() {
  return (
    <View style={styles.center}>
      <ActivityIndicator size="large" />
    </View>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: "center", justifyContent: "center" },
});
