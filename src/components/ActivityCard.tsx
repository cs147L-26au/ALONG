import { Image, Pressable, StyleSheet, View } from "react-native";
import type { Activity } from "../data/activities";
import { useAlong } from "../state/AlongProvider";
import { companionActivityAssets, companionAssets } from "../theme/assets";
import { colors } from "../theme/theme";
import { Icon, Text } from "./ui";

export function ActivityCard({
  activity,
  onPress,
}: {
  activity: Activity;
  onPress: () => void;
}) {
  const { profile, toggleSaved } = useAlong();
  const saved = profile.savedIds.includes(activity.id);
  const title = activity.title.replaceAll(
    "Sleepy",
    companionAssets[profile.companion].name,
  );
  return (
    <View style={styles.card}>
      <Pressable
        onPress={onPress}
        accessibilityRole="button"
        accessibilityLabel={`${title}, ${activity.seconds < 60 ? `${activity.seconds} seconds` : `${activity.seconds / 60} minutes`}`}
        style={({ pressed }) => [styles.main, pressed && { opacity: 0.65 }]}
      >
        <Image
          source={companionActivityAssets[profile.companion][activity.id]}
          style={styles.art}
        />
        <View style={{ flex: 1, gap: 5 }}>
          <Text variant="heading" style={styles.title}>
            {title}
          </Text>
          <Text variant="small">
            {activity.seconds < 60
              ? `${activity.seconds} sec`
              : `${activity.seconds / 60} min`}
          </Text>
        </View>
      </Pressable>
      <Pressable
        onPress={() => toggleSaved(activity.id)}
        accessibilityRole="button"
        accessibilityLabel={`${saved ? "Unsave" : "Save"} ${title}`}
        accessibilityState={{ selected: saved }}
        style={styles.save}
      >
        <Icon name="paw" filled={saved} size={25} />
      </Pressable>
    </View>
  );
}
const styles = StyleSheet.create({
  card: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.card,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: colors.border,
    minHeight: 116,
    paddingRight: 8,
  },
  main: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    padding: 10,
    minHeight: 116,
  },
  art: { width: 84, height: 88, resizeMode: "contain" },
  title: { fontSize: 19, lineHeight: 26 },
  save: {
    height: 50,
    width: 48,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 16,
  },
});
