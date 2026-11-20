import { useRouter } from "expo-router";
import { useState } from "react";
import { Pressable, StyleSheet, View } from "react-native";

import { ActivityCard } from "../components/ActivityCard";
import { Button, Icon, Page, Text } from "../components/ui";
import { activityById, type ActivityId } from "../data/activities";
import { useAlong } from "../state/AlongProvider";
import { colors } from "../theme/theme";

const tabs = [
  { key: "saved", label: "Saved", icon: "paw" },
  { key: "recent", label: "Recently done", icon: "history" },
] as const;

export default function HistoryScreen() {
  const router = useRouter();
  const { profile } = useAlong();
  const [tab, setTab] = useState<(typeof tabs)[number]["key"]>("saved");
  const ids =
    tab === "saved"
      ? profile.savedIds
      : [
          ...new Set(
            [...profile.completed]
              .sort((first, second) => second.completedAt - first.completedAt)
              .map(({ activityId }) => activityId),
          ),
        ];

  return (
    <Page
      title="Activity history"
      back={() => router.back()}
      home={() => router.dismissTo("/")}
    >
      <View style={styles.content}>
        <View style={styles.tabs} accessibilityRole="tablist">
          {tabs.map(({ key, label, icon }) => (
            <Pressable
              key={key}
              accessibilityRole="tab"
              accessibilityState={{ selected: tab === key }}
              onPress={() => setTab(key)}
              style={[styles.tab, tab === key && styles.selected]}
            >
              <Icon name={icon} size={20} />
              <Text style={tab === key && styles.selectedText}>{label}</Text>
            </Pressable>
          ))}
        </View>
        {ids.length === 0 ? (
          <View style={styles.empty}>
            <Text variant="heading" accessibilityRole="header">
              {tab === "saved"
                ? "No saved activities yet"
                : "No completed activities yet"}
            </Text>
            <Text>
              {tab === "saved"
                ? "Tap the bookmark on an activity to save it here."
                : "Activities appear here when you finish them."}
            </Text>
            <Button
              label="Browse activities"
              onPress={() => router.dismissTo("/discover")}
            />
          </View>
        ) : (
          <View style={styles.cards}>
            {ids.map((id) => (
              <ActivityCard
                key={id}
                activity={activityById[id as ActivityId]}
                onPress={() =>
                  router.push({ pathname: "/activity/[id]", params: { id } })
                }
              />
            ))}
          </View>
        )}
      </View>
    </Page>
  );
}

const styles = StyleSheet.create({
  content: { gap: 16 },
  tabs: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  tab: {
    flexGrow: 1,
    minHeight: 48,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 7,
    backgroundColor: colors.card,
    borderColor: colors.border,
    borderWidth: 1,
    borderRadius: 16,
    paddingHorizontal: 10,
    paddingVertical: 8,
  },
  selected: { backgroundColor: colors.sage, borderColor: colors.primary },
  selectedText: { color: colors.primary, fontWeight: "700" },
  empty: {
    gap: 14,
    padding: 20,
    backgroundColor: colors.card,
    borderColor: colors.border,
    borderWidth: 1,
    borderRadius: 24,
  },
  cards: { gap: 10 },
});
