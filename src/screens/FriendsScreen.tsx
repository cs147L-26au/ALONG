import { useState } from "react";
import { useRouter } from "expo-router";
import {
  Image,
  Platform,
  Pressable,
  StyleSheet,
  useWindowDimensions,
  View,
} from "react-native";
import { Page, Text, Icon } from "../components/ui";
import { friends } from "../data/companions";
import { unlockedCompanions } from "../domain/profile";
import { useAlong } from "../state/AlongProvider";
import { navigationAssets } from "../theme/assets";
import { colors, shared } from "../theme/theme";
const familiarityTips = [
  "Complete a Low, Medium, or High energy activity to earn 5, 8, or 10 points.",
  "With No timer, tap Finish when you’re done.",
  "Leaving early adds 0 points.",
  "Continuing the same activity doesn’t earn extra points.",
  "At 100 points, you unlock a random companion and keep any extra points.",
];

export default function FriendsScreen() {
  const router = useRouter();
  const { profile, unlockFriendDemo } = useAlong();
  const unlocked = unlockedCompanions(profile);
  const allUnlocked = unlocked.length === friends.length;
  const [help, setHelp] = useState(false);
  const { width } = useWindowDimensions();
  const [gridWidth, setGridWidth] = useState(Math.min(width, 600) - 40);
  const columns = gridWidth >= 312 ? 3 : 2;
  const cardWidth = (gridWidth - (columns - 1) * 8) / columns;
  const score = profile.familiarity;
  return (
    <Page
      title="Friends"
      back={() => (router.canGoBack() ? router.back() : router.dismissTo("/"))}
      home={() => router.dismissTo("/")}
      contentStyle={{ gap: 14, paddingTop: 12 }}
    >
      <Text variant="title" accessibilityRole="header" style={styles.title}>
        Your companions
      </Text>
      <Text>{unlocked.length} of {friends.length} companions available.</Text>
      <View style={[shared.card, styles.progressCard]}>
        <View style={styles.heading}>
          <Text variant="heading" style={styles.progressTitle}>
            Familiarity
          </Text>
          <Text testID="familiarity-score" style={styles.score}>
            {score}
          </Text>
        </View>
        <View
          accessibilityRole="progressbar"
          accessibilityLabel="Familiarity progress"
          accessibilityValue={{ min: 0, max: 100, now: score }}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={score}
          style={styles.rail}
        >
          <View style={[styles.fill, { width: `${score}%` }]} />
        </View>
        <Text>
          {allUnlocked ? "All friends unlocked" : `${100 - score} more ${100 - score === 1 ? "point" : "points"} to reach 100.`}
        </Text>
        <View style={styles.help}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="How familiarity works"
            accessibilityState={{ expanded: help }}
            aria-expanded={help}
            onPress={() => setHelp((v) => !v)}
            style={styles.helpHeader}
          >
            <View style={{ transform: [{ rotate: help ? "90deg" : "0deg" }] }}>
              <Icon name="chevron" size={16} />
            </View>
            <Text style={{ fontWeight: "600", flex: 1 }}>
              How familiarity works
            </Text>
          </Pressable>
          {help && (
            <View role="list" style={styles.helpList}>
              {(allUnlocked
                ? [...familiarityTips.slice(0, -1), "Every 100 points starts a new round. You keep any extra points."]
                : familiarityTips).map((tip) => (
                <View key={tip} role="listitem" style={styles.helpItem}>
                  <Text aria-hidden>•</Text>
                  <Text style={styles.helpTip}>{tip}</Text>
                </View>
              ))}
            </View>
          )}
        </View>
      </View>
      <View
        onLayout={(event) => setGridWidth(event.nativeEvent.layout.width)}
        style={styles.grid}
      >
        {friends.map((friend) => {
          const selected = profile.companion === friend.id;
          const locked = !unlocked.includes(friend.id);
          const status = locked
            ? "Locked"
            : selected
              ? "With you"
              : "Available";
          return (
            <Pressable
              key={friend.id}
              accessibilityRole="button"
              accessibilityLabel={`${friend.name}, ${status}`}
              onPress={() =>
                router.push({
                  pathname: "/companion/[id]",
                  params: { id: friend.id },
                })
              }
              style={({ pressed }) => [
                styles.card,
                { width: cardWidth },
                pressed && { opacity: 0.75 },
              ]}
            >
              <Image
                source={friend.body}
                accessible={false}
                style={[
                  styles.art,
                  locked && { opacity: 0.5 },
                  locked &&
                    Platform.OS === "web" && { filter: "grayscale(0.6)" },
                ]}
              />
              <Text style={styles.name}>{friend.name}</Text>
              <View style={styles.status}>
                {locked && (
                  <Image
                    source={navigationAssets.lock}
                    accessible={false}
                    style={styles.lock}
                  />
                )}
                <Text style={styles.statusText}>
                  {selected ? "✓ " : ""}
                  {status}
                </Text>
              </View>
            </Pressable>
          );
        })}
      </View>
      <Pressable accessibilityRole="button" onPress={unlockFriendDemo} style={styles.demo}>
        <Text variant="small">Unlock friend demo</Text>
      </Pressable>
    </Page>
  );
}
const styles = StyleSheet.create({
  title: { fontSize: 28, lineHeight: 35 },
  progressCard: { gap: 12, borderRadius: 22 },
  heading: {
    flexDirection: "row",
    alignItems: "baseline",
    justifyContent: "space-between",
    gap: 12,
  },
  progressTitle: { fontSize: 18, lineHeight: 25, flexShrink: 1 },
  score: {
    fontSize: 24,
    lineHeight: 29,
    fontWeight: "700",
    fontVariant: ["tabular-nums"],
  },
  rail: {
    height: 6,
    borderRadius: 3,
    backgroundColor: colors.border,
    overflow: "hidden",
  },
  fill: { height: 6, backgroundColor: colors.primary, borderRadius: 3 },
  help: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 17,
    paddingHorizontal: 14,
  },
  helpHeader: {
    minHeight: 48,
    flexDirection: "row",
    gap: 4,
    alignItems: "center",
    paddingVertical: 10,
  },
  helpList: { gap: 8, paddingBottom: 14 },
  helpItem: { flexDirection: "row", gap: 8 },
  helpTip: { flex: 1 },
  demo: { alignSelf: "flex-start", justifyContent: "center", minHeight: 44, paddingHorizontal: 8 },
  grid: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  card: {
    minHeight: 126,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 21,
    backgroundColor: colors.card,
    paddingHorizontal: 4,
    paddingVertical: 9,
    gap: 3,
    alignItems: "center",
    justifyContent: "center",
  },
  art: { width: 90, maxWidth: "100%", height: 76, resizeMode: "contain" },
  name: {
    fontSize: 16,
    lineHeight: 22,
    fontWeight: "700",
    textAlign: "center",
  },
  status: {
    flexDirection: "row",
    gap: 3,
    alignItems: "center",
    justifyContent: "center",
  },
  statusText: { fontSize: 14, lineHeight: 20, textAlign: "center" },
  lock: { width: 12, height: 14, resizeMode: "contain" },
});
