import { useRouter } from "expo-router";
import { useState } from "react";
import { Pressable, StyleSheet, View } from "react-native";

import { ActivityCard } from "../components/ActivityCard";
import { Page, Text } from "../components/ui";
import { activities, type Energy } from "../data/activities";
import { filterActivities } from "../domain/discovery";
import { useAlong } from "../state/AlongProvider";
import { colors } from "../theme/theme";

type Filter = Energy | "all";

const filters: { key: Filter; label: string }[] = [
  { key: "low", label: "Low" },
  { key: "medium", label: "Medium" },
  { key: "high", label: "High" },
  { key: "all", label: "All" },
];

export default function LibraryScreen() {
  const router = useRouter();
  const { energy } = useAlong();
  const [filter, setFilter] = useState<Filter>(energy);
  const visibleActivities = filterActivities(activities, filter);

  return (
    <Page
      title="Activity library"
      back={() => router.back()}
      home={() => router.dismissTo("/")}
    >
      <View style={styles.content}>
        <View style={styles.filters} accessibilityRole="tablist">
          {filters.map(({ key, label }) => (
            <Pressable
              key={key}
              accessibilityRole="tab"
              accessibilityState={{ selected: filter === key }}
              onPress={() => setFilter(key)}
              style={[styles.filter, filter === key && styles.selected]}
            >
              <Text style={filter === key && styles.selectedText}>{label}</Text>
            </Pressable>
          ))}
        </View>
        <Text accessibilityLiveRegion="polite" style={styles.count}>
          {visibleActivities.length} activities
        </Text>
        <View style={styles.cards}>
          {visibleActivities.map((activity) => (
            <ActivityCard
              key={activity.id}
              activity={activity}
              onPress={() =>
                router.push({
                  pathname: "/activity/[id]",
                  params: { id: activity.id },
                })
              }
            />
          ))}
        </View>
      </View>
    </Page>
  );
}

const styles = StyleSheet.create({
  content: { gap: 14 },
  filters: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  filter: {
    minWidth: 48,
    minHeight: 48,
    flexGrow: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.card,
    borderColor: colors.border,
    borderWidth: 1,
    borderRadius: 16,
    paddingHorizontal: 10,
  },
  selected: { backgroundColor: colors.sage, borderColor: colors.primary },
  selectedText: { color: colors.primary, fontWeight: "700" },
  count: { color: colors.muted },
  cards: { gap: 10 },
});
