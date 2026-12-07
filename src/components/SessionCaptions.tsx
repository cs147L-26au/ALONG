import { Platform, Pressable, StyleSheet, Text, View } from "react-native";
import { colors, sceneControlFill } from "../theme/theme";
import { spatialCaptionLayout, type CaptionProjection } from "./sceneCaptionPosition";
import { SessionSymbol } from "./SessionSymbol";

export type SceneCaption = { companion: string; text: string };

export function SessionCaptionBubble({ caption, spatial }: {
  caption: SceneCaption;
  spatial?: { projection: CaptionProjection; frameHeight: number };
}) {
  const { scale, ...position } = spatial
    ? spatialCaptionLayout(spatial.projection, spatial.frameHeight)
    : { scale: 1 };
  return (
    <View
      pointerEvents="none"
      accessibilityElementsHidden={Platform.OS !== "web"}
      importantForAccessibility={Platform.OS === "web" ? "auto" : "no-hide-descendants"}
      style={[
        styles.captionBubble,
        spatial
          ? [position, { transformOrigin: "center bottom", transform: [{ scale }] }]
          : styles.regularCaption,
      ]}
    >
      <Text style={styles.speaker}>{caption.companion} says</Text>
      <Text style={styles.caption} aria-live={Platform.OS === "web" ? "polite" : undefined}>
        {caption.text}
      </Text>
    </View>
  );
}

/** A native reading target stays in the scene slot when AR projections move. */
export function AccessibleSceneCaption({ caption }: { caption: SceneCaption }) {
  if (Platform.OS === "web") return null;
  return (
    <View
      accessible
      accessibilityRole="text"
      accessibilityLabel={`${caption.companion} says: ${caption.text}`}
      pointerEvents="none"
      style={styles.captionTarget}
    />
  );
}

export function SessionPromptButton({ hasMore, paused, onRequest }: {
  hasMore: boolean;
  paused: boolean;
  onRequest: () => void;
}) {
  const disabled = paused || !hasMore;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={hasMore ? "Ask for a prompt" : "All prompts shared"}
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onRequest}
      style={({ pressed }) => [styles.ask, disabled && { opacity: 0.55 }, pressed && { opacity: 0.75 }]}
    >
      <SessionSymbol name="request" size={22} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  captionBubble: {
    position: "absolute",
    paddingVertical: 7,
    paddingHorizontal: 10,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 14,
    backgroundColor: "#FFFBF2F5",
    boxShadow: "0px 2px 5px rgba(38,48,32,0.2)",
  },
  captionTarget: { position: "absolute", left: 10, right: 10, top: 60, height: 44 },
  regularCaption: { left: 10, right: 10, top: 60 },
  speaker: { fontFamily: "Inter", fontSize: 14, lineHeight: 20, color: "#634830" },
  caption: {
    fontFamily: "Lora",
    fontSize: 16,
    lineHeight: 23,
    color: colors.text,
  },
  ask: {
    position: "absolute",
    right: 8,
    bottom: 8,
    minHeight: 46,
    minWidth: 46,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "#A6A191",
    borderRadius: 15,
    backgroundColor: sceneControlFill,
  },
});
