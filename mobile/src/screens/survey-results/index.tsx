import { Stack, useLocalSearchParams } from "expo-router";
import { RefreshControl, ScrollView, StyleSheet, Text } from "react-native";
import Banner from "@/components/banner";
import Spinner from "@/components/spinner";
import StateView from "@/components/state-view";
import { colors } from "@/constants/colors";
import { QuestionSummary, useSurveyResults } from "@/features/surveys";

// Экран результатов: сводка по каждому вопросу опроса
export default function SurveyResultsScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { data, isPending, isError, error, refetch, isRefetching } = useSurveyResults(id);

  if (isPending) return <Spinner />;

  if (isError && !data) {
    return (
      <StateView
        tone="error"
        title="Couldn't load results"
        message={error.message}
        actionLabel="Try again"
        onAction={() => refetch()}
      />
    );
  }

  return (
    <ScrollView
      contentContainerStyle={styles.content}
      contentInsetAdjustmentBehavior="automatic"
      refreshControl={<RefreshControl refreshing={isRefetching} onRefresh={() => void refetch()} />}
    >
      <Stack.Screen options={{ title: "Results" }} />
      {/* Обновить не удалось, но старые результаты есть: показываем их и сообщаем об ошибке */}
      {isError ? <Banner title="Couldn't refresh results" message={error.message} /> : null}
      <Text style={styles.title}>{data.title}</Text>
      <Text style={styles.total}>
        {data.totalResponses} {data.totalResponses === 1 ? "response" : "responses"}
        {data.status === "closed" ? " · closed" : ""}
      </Text>

      {data.questions.map((q) => (
        <QuestionSummary key={q.questionId} result={q} />
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { padding: 16, gap: 12 },
  title: { fontSize: 22, fontWeight: "700", color: colors.text },
  total: { fontSize: 14, color: colors.textMuted, marginBottom: 4 },
});
