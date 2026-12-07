import { StyleSheet, Text, View } from "react-native";
import Button from "@/components/button";
import Card from "@/components/card";
import { colors } from "@/constants/colors";
import type { Survey } from "../types";

interface Props {
  survey: Survey;
  onFill: () => void;
  onResults: () => void;
}

export default function SurveyCard({ survey, onFill, onResults }: Props) {
  const count = survey.questions.length;
  return (
    <Card>
      <Text style={styles.title}>{survey.title}</Text>
      {survey.description ? <Text style={styles.description}>{survey.description}</Text> : null}
      <Text style={styles.meta}>
        {count} {count === 1 ? "question" : "questions"}
      </Text>
      <View style={styles.actions}>
        <Button title="Take survey" onPress={onFill} style={styles.action} />
        <Button title="Results" onPress={onResults} variant="secondary" style={styles.action} />
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  title: { fontSize: 18, fontWeight: "700", color: colors.text },
  description: { fontSize: 15, color: colors.textSecondary },
  meta: { fontSize: 13, color: colors.textFaint },
  actions: { flexDirection: "row", gap: 10, marginTop: 6 },
  action: { flex: 1 },
});
