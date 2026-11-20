import { useRouter } from "expo-router";
import { useState } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import { ActivityCard } from "../components/ActivityCard";
import { DiscoveryNavigation } from "../components/DiscoveryNavigation";
import { DiscoverySymbol } from "../components/DiscoverySymbol";
import { Page, Text } from "../components/ui";
import { activityById, type ActivityId } from "../data/activities";
import { useAlong } from "../state/AlongProvider";
import { colors } from "../theme/theme";
function Collection({
  label,
  ids,
  empty,
  symbol,
}: {
  label: string;
  ids: string[];
  empty: string;
  symbol: "paw-bookmark" | "puppy-clock";
}) {
  const router = useRouter();
  const [expanded, setExpanded] = useState(false);
  const valid = ids.filter((id) => Object.hasOwn(activityById, id));
  return (
    <View style={{ gap: 8 }} accessibilityLabel={label}>
      <View style={{ flexDirection: "row", alignItems: "center", gap: 9 }}>
        <DiscoverySymbol name={symbol} size={25} />
        <Text
          variant="heading"
          accessibilityRole="header"
          style={{ fontSize: 20, lineHeight: 26 }}
        >
          {label}
        </Text>
      </View>
      {valid.length === 0 ? (
        <Text style={styles.empty}>{empty}</Text>
      ) : (
        <View style={{ gap: 8 }}>
          {(expanded ? valid : valid.slice(0, 2)).map((id) => (
            <ActivityCard
              compact
              mixedEnergy
              key={id}
              activity={activityById[id as ActivityId]}
              onPress={() =>
                router.push({ pathname: "/activity/[id]", params: { id } })
              }
            />
          ))}
        </View>
      )}
      {valid.length > 2 && (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`${expanded ? "Show fewer" : `Show ${valid.length - 2} more`} ${label.toLowerCase()} activities`}
          accessibilityState={{ expanded }}
          aria-expanded={expanded}
          onPress={() => setExpanded((v) => !v)}
          style={styles.more}
        >
          <Text style={{ fontSize: 15, fontWeight: "600" }}>
            {expanded ? "Show fewer" : `Show ${valid.length - 2} more`}
          </Text>
        </Pressable>
      )}
    </View>
  );
}
export default function HistoryScreen() {
  const { profile } = useAlong();
  const recent = [
    ...new Set(
      [...profile.completed]
        .sort((a, b) => b.completedAt - a.completedAt)
        .map((c) => c.activityId),
    ),
  ];
  return (
    <Page
      header={<DiscoveryNavigation />}
      contentStyle={{ paddingTop: 6, gap: 14 }}
    >
      <Text
        variant="title"
        accessibilityRole="header"
        style={{ fontSize: 28, lineHeight: 35 }}
      >
        Activity history
      </Text>
      <Collection
        label="Saved"
        symbol="paw-bookmark"
        ids={profile.savedIds}
        empty="Tap the bookmark on an activity to save it here."
      />
      <Collection
        label="Recently done"
        symbol="puppy-clock"
        ids={recent}
        empty="Activities appear here when you finish them."
      />
    </Page>
  );
}
const styles = StyleSheet.create({
  empty: {
    paddingVertical: 12,
    paddingHorizontal: 15,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 14,
    backgroundColor: colors.card,
    color: colors.muted,
  },
  more: { minHeight: 44, justifyContent: "center" },
});
