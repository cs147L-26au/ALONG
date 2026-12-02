import {
  Image,
  Pressable,
  StyleSheet,
  useWindowDimensions,
  View,
} from "react-native";
import type { Activity } from "../data/activities";
import { useAlong } from "../state/AlongProvider";
import { companionActivityArt, companionAssets } from "../theme/assets";
import { colors } from "../theme/theme";
import { DiscoverySymbol } from "./DiscoverySymbol";
import { Text } from "./ui";

export function ActivityCard({
  activity,
  onPress,
  compact = false,
  cardHeight,
  mixedEnergy = false,
}: {
  activity: Activity;
  onPress: () => void;
  compact?: boolean;
  cardHeight?: number;
  mixedEnergy?: boolean;
}) {
  const { width, height } = useWindowDimensions();
  const regularArtSize = compact
    ? Math.max(58, Math.min(72, width * 0.17))
    : Math.max(58, Math.min(104, width * 0.24));
  const artSize = cardHeight === undefined ? regularArtSize : Math.min(regularArtSize, cardHeight * 0.7);
  const rowHeight = compact
    ? 70
    : Math.max(60, Math.min(170, (height - 430) / 3));
  const { profile, toggleSaved } = useAlong();
  const saved = profile.savedIds.includes(activity.id);
  const title = activity.custom ? activity.title : activity.title.replaceAll(
    "Sleepy",
    companionAssets[profile.companion].name,
  );
  return (
    <View style={[styles.card, { height: cardHeight }]}>
      <Pressable
        onPress={onPress}
        accessibilityRole="button"
        accessibilityLabel={`${title}, ${activity.noTimer ? "no timer" : activity.seconds < 60 ? `${activity.seconds} seconds` : `${activity.seconds / 60} minutes`}`}
        style={({ pressed }) => [
          styles.main,
          cardHeight === undefined ? { minHeight: rowHeight } : styles.fillCard,
          pressed && { opacity: 0.65 },
        ]}
      >
        <Image
          source={activity.custom ? companionAssets[profile.companion].body : companionActivityArt(profile.companion, activity.id, "card")}
          style={[styles.art, { width: artSize, height: artSize }]}
        />
        <View style={{ flex: 1, gap: 5 }}>
          <Text variant="heading" style={styles.title} numberOfLines={cardHeight === undefined ? undefined : 2}>
            {title}
          </Text>
          <View style={{ flexDirection: "row", alignItems: "center", gap: 5 }}>
            <DiscoverySymbol name="clock" size={16} />
            <Text variant="small">
              {activity.noTimer ? "No timer" : activity.seconds < 60
                ? `${activity.seconds} sec`
                : `${activity.seconds / 60} min`}
              {activity.custom ? " · Customized" : mixedEnergy
                ? ` · ${activity.energy[0].toUpperCase()}${activity.energy.slice(1)}`
                : ""}
            </Text>
          </View>
        </View>
      </Pressable>
      <Pressable
        onPress={() => toggleSaved(activity.id)}
        accessibilityRole="button"
        accessibilityLabel={`${saved ? "Unsave" : "Save"} ${title}`}
        accessibilityState={{ selected: saved }}
        aria-pressed={saved}
        style={styles.save}
      >
        <DiscoverySymbol name="paw-bookmark" selected={saved} size={28} />
      </Pressable>
    </View>
  );
}
const styles = StyleSheet.create({
  card: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.card,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 6,
    gap: 0,
    boxShadow: "0px 3px 0px rgba(99,72,48,0.047)",
  },
  main: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingLeft: 4,
    paddingRight: 0,
  },
  fillCard: { alignSelf: "stretch" },
  art: { width: 84, height: 88, resizeMode: "contain" },
  title: { fontSize: 18, lineHeight: 23, fontWeight: "500" },
  save: {
    height: 50,
    width: 44,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 16,
  },
});
