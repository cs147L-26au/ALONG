import { Image, ImageBackground, StyleSheet, View } from "react-native";
import type { ReactNode } from "react";
import type { Activity } from "../data/activities";
import { LiveSceneWindow } from "./LiveScene";
import type { SceneCaption } from "./SessionCaptions";
import { useAlong } from "../state/AlongProvider";
import { companionActivityArt, companionAssets, sceneAssets } from "../theme/assets";
import { colors } from "../theme/theme";
import { Text } from "./ui";

export function ActivityScene({
  activity,
  overlay,
  caption,
  companionId,
  height,
}: {
  activity: Activity;
  overlay?: ReactNode;
  caption?: SceneCaption;
  companionId?: keyof typeof companionAssets;
  height?: number;
}) {
  const { profile } = useAlong();
  const companion = companionId ?? profile.companion;
  const body = companionAssets[companion].body;
  const artwork = activity.custom ? body : companionActivityArt(companion, activity.id);
  const sceneHeight = height ?? 300;
  const pictureSize = Math.min(230, sceneHeight - 24);
  return (
    <LiveSceneWindow
      companion={companion}
      source={artwork}
      radius={26}
      style={[styles.scene, height === undefined ? undefined : { height }]}
      overlay={overlay}
      caption={caption}
    >
      <ImageBackground
        source={sceneAssets[activity.scene]}
        style={styles.photo}
        imageStyle={styles.background}
      >
        <View style={styles.label}>
          <Text variant="small">
            Sample {activity.scene === "outside" ? "garden" : "room"}
          </Text>
        </View>
        <Image
          source={artwork}
          style={[styles.companion, { width: pictureSize, height: pictureSize }]}
        />
      </ImageBackground>
    </LiveSceneWindow>
  );
}
const styles = StyleSheet.create({
  scene: {
    width: "100%",
    height: 300,
    borderRadius: 26,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: colors.border,
  },
  photo: { ...StyleSheet.absoluteFill, justifyContent: "flex-end", alignItems: "center" },
  background: { resizeMode: "cover" },
  companion: {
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
