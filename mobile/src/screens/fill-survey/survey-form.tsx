import { router, Stack } from "expo-router";
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text } from "react-native";
import Banner from "@/components/banner";
import Button from "@/components/button";
import { QuestionField, useSurveyForm, type Survey } from "@/features/surveys";
import { useToast } from "@/features/toast";
import { colors } from "@/constants/colors";

// Часть экрана заполнения: сама форма (лежит рядом, потому что нужна только этому экрану)
export default function SurveyForm({ survey }: { survey: Survey }) {
  const toast = useToast();
  const { control, errors, submit, isSubmitting, submitError } = useSurveyForm(survey, {
    onSubmitted: () => {
      toast.show("Thanks! Your answers were submitted.");
      // Назад к списку. Если экран открыт по прямой ссылке, возвращаться некуда: открываем список
      if (router.canGoBack()) router.back();
      else router.replace("/");
    },
  });

  return (
    <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === "ios" ? "padding" : undefined}>
      <Stack.Screen options={{ title: survey.title }} />
      <ScrollView
        contentContainerStyle={styles.content}
        contentInsetAdjustmentBehavior="automatic"
        keyboardShouldPersistTaps="handled"
      >
        {survey.description ? <Text style={styles.description}>{survey.description}</Text> : null}

        {survey.questions.map((q) => (
          <QuestionField
            key={q.id}
            question={q}
            control={control}
            error={errors[q.id]?.message as string | undefined}
          />
        ))}

        {/* Ошибка отправки (сеть, сервер, закрытый опрос...) */}
        {submitError ? <Banner title="Couldn't submit your answers" message={submitError} /> : null}

        <Button title="Submit" onPress={submit} loading={isSubmitting} style={styles.submit} />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  content: { padding: 16, gap: 12 },
  description: { fontSize: 15, color: colors.textSecondary, marginBottom: 4 },
  submit: { marginBottom: 24 },
});
