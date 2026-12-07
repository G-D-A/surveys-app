import { router } from "expo-router";
import { FlatList, StyleSheet, View } from "react-native";
import Banner from "@/components/banner";
import Spinner from "@/components/spinner";
import StateView from "@/components/state-view";
import { SurveyCard, useSurveys } from "@/features/surveys";

// Экран списка: собирает UI-компоненты и вызывает логику фичи «опросы»
export default function SurveyListScreen() {
  const { data, isPending, isError, error, refetch, isRefetching } = useSurveys();

  if (isPending) return <Spinner />;

  // Ошибка и нечего показать из кэша
  if (isError && !data) {
    return (
      <StateView
        tone="error"
        title="Couldn't load surveys"
        message={error.message}
        actionLabel="Try again"
        onAction={() => refetch()}
      />
    );
  }

  return (
    <FlatList
      data={data}
      keyExtractor={(s) => s.id}
      // На iOS шапка полупрозрачная: без этого первая карточка уезжает под неё
      contentInsetAdjustmentBehavior="automatic"
      contentContainerStyle={data.length === 0 ? styles.emptyContent : styles.list}
      // Потянуть вниз, чтобы обновить
      refreshing={isRefetching}
      onRefresh={refetch}
      // Обновить не удалось, но старый список есть: показываем его и сообщаем об ошибке
      ListHeaderComponent={
        isError ? (
          <View style={styles.header}>
            <Banner title="Couldn't refresh surveys" message={error.message} />
          </View>
        ) : undefined
      }
      ListEmptyComponent={
        <StateView
          title="No active surveys"
          message="There is nothing to fill out right now. Pull down to refresh."
        />
      }
      renderItem={({ item }) => (
        <SurveyCard
          survey={item}
          onFill={() => router.push({ pathname: "/survey/[id]", params: { id: item.id } })}
          onResults={() => router.push({ pathname: "/results/[id]", params: { id: item.id } })}
        />
      )}
      ItemSeparatorComponent={() => <View style={styles.separator} />}
    />
  );
}

const styles = StyleSheet.create({
  list: { padding: 16 },
  emptyContent: { flexGrow: 1 },
  separator: { height: 12 },
  header: { marginBottom: 12 },
});
