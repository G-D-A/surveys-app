import { StyleSheet, Text, View } from "react-native";
import Card from "@/components/card";
import ProgressBar from "@/components/progress-bar";
import { colors } from "@/constants/colors";
import type { QuestionResult } from "../types";

// Карточка с результатами одного вопроса
export default function QuestionSummary({ result }: { result: QuestionResult }) {
  return (
    <Card style={styles.card}>
      <Text style={styles.question}>{result.text}</Text>
      <Body result={result} />
    </Card>
  );
}

function Body({ result }: { result: QuestionResult }) {
  if (result.type === "single_choice") {
    return (
      <View style={styles.rows}>
        {result.options.map((o) => (
          <BarRow
            key={o.option}
            label={o.option}
            count={o.count}
            // Доля считается от числа ответивших на этот вопрос
            percent={result.answered ? (o.count / result.answered) * 100 : 0}
          />
        ))}
      </View>
    );
  }

  if (result.type === "rating") {
    if (result.average === null) return <Text style={styles.empty}>No ratings yet</Text>;
    return (
      <View style={styles.rows}>
        <View style={styles.averageRow}>
          <Text style={styles.average}>{result.average.toFixed(2)}</Text>
          <Text style={styles.averageOf}>
            / 5 · {result.answered} {result.answered === 1 ? "rating" : "ratings"}
          </Text>
        </View>
        {(["5", "4", "3", "2", "1"] as const).map((star) => (
          <BarRow
            key={star}
            label={`${star} ★`}
            count={result.distribution[star]}
            percent={(result.distribution[star] / result.answered) * 100}
          />
        ))}
      </View>
    );
  }

  // text
  if (result.answers.length === 0) return <Text style={styles.empty}>No answers yet</Text>;
  return (
    <View style={styles.rows}>
      {result.answers.map((a, i) => (
        <View key={i} style={styles.textAnswer}>
          <Text style={styles.textAnswerText}>{a}</Text>
        </View>
      ))}
    </View>
  );
}

// Строка с подписью, полоской и числом голосов
function BarRow({ label, count, percent }: { label: string; count: number; percent: number }) {
  return (
    <View style={styles.barRow}>
      <View style={styles.barHeader}>
        <Text style={styles.barLabel}>{label}</Text>
        <Text style={styles.barCount}>
          {count} · {Math.round(percent)}%
        </Text>
      </View>
      <ProgressBar percent={percent} />
    </View>
  );
}

const styles = StyleSheet.create({
  card: { gap: 12 },
  question: { fontSize: 16, fontWeight: "600", color: colors.text },
  rows: { gap: 10 },
  empty: { fontSize: 15, color: colors.textFaint },
  averageRow: { flexDirection: "row", alignItems: "baseline", gap: 6 },
  average: { fontSize: 36, fontWeight: "700", color: colors.star },
  averageOf: { fontSize: 15, color: colors.textMuted },
  barRow: { gap: 4 },
  barHeader: { flexDirection: "row", justifyContent: "space-between" },
  barLabel: { fontSize: 15, color: colors.text },
  barCount: { fontSize: 14, color: colors.textMuted },
  textAnswer: { backgroundColor: colors.background, borderRadius: 8, padding: 10 },
  textAnswerText: { fontSize: 15, color: colors.text },
});
