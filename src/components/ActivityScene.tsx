import { Image, ImageBackground, StyleSheet, View } from "react-native";
import type { ReactNode } from "react";
import type { Activity, ActivityId } from "../data/activities";
import { useAlong } from "../state/AlongProvider";
import { companionSceneActivityAssets, companionAssets, sceneAssets } from "../theme/assets";
import { colors } from "../theme/theme";
import { Text } from "./ui";

export function ActivityScene({
  activity,
  overlay,
  height,
}: {
  activity: Activity;
  overlay?: ReactNode;
  height?: number;
}) {
  const { profile } = useAlong();
  return (
    <ImageBackground
      source={sceneAssets[activity.scene]}
      style={[styles.scene, height === undefined ? undefined : { height }]}
      imageStyle={styles.background}
    >
      <View style={styles.label}>
        <Text variant="small">
          Sample {activity.scene === "outside" ? "garden" : "room"}
        </Text>
      </View>
      <Image
        source={activity.custom ? companionAssets[profile.companion].body : companionSceneActivityAssets[profile.companion][activity.id as ActivityId]}
        style={[styles.companion, height === undefined ? undefined : { width: Math.min(230, height - 24), height: Math.min(230, height - 24) }]}
      />
      {overlay}
    </ImageBackground>
  );
}
const styles = StyleSheet.create({
  scene: {
    width: "100%",
    height: 300,
    borderRadius: 26,
    overflow: "hidden",
    justifyContent: "flex-end",
    alignItems: "center",
    borderWidth: 1,
    borderColor: colors.border,
  },
  background: { resizeMode: "cover" },
  companion: {
    width: 230,
    height: 230,
    resizeMode: "contain",
    marginBottom: 12,
  },
  label: {
    position: "absolute",
    top: 10,
    left: 10,
    borderRadius: 12,
    backgroundColor: colors.card,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
});
