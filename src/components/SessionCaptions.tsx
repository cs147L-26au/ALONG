import { Pressable, StyleSheet, View } from "react-native";
import { colors } from "../theme/theme";
import { SessionSymbol } from "./SessionSymbol";
import { Text } from "./ui";

export function SessionCaptions({
  companion,
  text,
  showCaptions,
  requestMode,
  hasMore,
  paused,
  onRequest,
}: {
  companion: string;
  text: string | undefined;
  showCaptions: boolean;
  requestMode: boolean;
  hasMore: boolean;
  paused: boolean;
  onRequest: () => void;
}) {
  const showText = showCaptions && !!text;
  if (!showText && !requestMode) return null;
  return (
    <View
      pointerEvents="box-none"
      style={[styles.container, !showText && styles.buttonOnly]}
    >
      {showText && (
        <View pointerEvents="none">
          <Text style={styles.speaker}>{companion} says</Text>
          <Text
            style={styles.caption}
            accessibilityLiveRegion="polite"
            aria-live="polite"
          >
            {text}
          </Text>
        </View>
      )}
      {requestMode && (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={
            hasMore ? "Ask for a prompt" : "All prompts shared"
          }
          accessibilityState={{ disabled: paused || !hasMore }}
          aria-disabled={paused || !hasMore}
          disabled={paused || !hasMore}
          onPress={onRequest}
          style={[
            styles.ask,
            showText && { marginTop: 6 },
            (paused || !hasMore) && { opacity: 0.65 },
          ]}
        >
          <SessionSymbol name="request" size={20} />
          <Text style={styles.askLabel}>
            {hasMore ? "Ask for a prompt" : "All prompts shared"}
          </Text>
        </Pressable>
      )}
    </View>
  );
}
const styles = StyleSheet.create({
  container: {
    position: "absolute",
    zIndex: 4,
    top: 63,
    left: 10,
    right: 10,
    paddingVertical: 7,
    paddingHorizontal: 10,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 14,
    backgroundColor: "#FFFBF2F5",
    boxShadow: "0px 2px 5px rgba(38,48,32,0.07)",
  },
  buttonOnly: {
    padding: 0,
    borderWidth: 0,
    backgroundColor: "transparent",
    boxShadow: "none",
  },
  speaker: { fontSize: 14, lineHeight: 20, color: "#634830" },
  caption: {
    fontFamily: "Lora",
    fontSize: 16,
    lineHeight: 23,
    color: colors.text,
  },
  ask: {
    alignSelf: "flex-start",
    minHeight: 44,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 7,
    paddingVertical: 7,
    paddingHorizontal: 13,
    borderWidth: 1,
    borderColor: "#A6B191",
    borderRadius: 24,
    backgroundColor: colors.card,
  },
  askLabel: { fontSize: 15, lineHeight: 20, fontWeight: "600" },
});
