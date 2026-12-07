import { Controller, type Control } from "react-hook-form";
import FormField from "@/components/form-field";
import RadioGroup from "@/components/radio-group";
import StarRating from "@/components/star-rating";
import TextField from "@/components/text-field";
import type { FormValues } from "../form";
import type { Question } from "../types";

interface Props {
  question: Question;
  control: Control<FormValues>;
  error?: string;
}

// Поле формы для одного вопроса: нужный ввод выбирается по типу вопроса
export default function QuestionField({ question, control, error }: Props) {
  return (
    <Controller
      control={control}
      name={question.id}
      render={({ field }) => (
        <FormField label={question.text} required={question.required} error={error}>
          {question.type === "text" ? (
            <TextField
              value={(field.value as string) ?? ""}
              onChangeText={field.onChange}
              onBlur={field.onBlur}
              hasError={!!error}
              placeholder="Your answer"
              maxLength={2000}
            />
          ) : question.type === "single_choice" ? (
            <RadioGroup
              options={question.options ?? []}
              value={field.value as string | undefined}
              onChange={field.onChange}
            />
          ) : (
            <StarRating value={field.value as number | undefined} onChange={field.onChange} />
          )}
        </FormField>
      )}
    />
  );
}
