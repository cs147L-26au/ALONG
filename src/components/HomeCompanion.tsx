import { useEffect, useMemo, useState } from "react";
import {
  AccessibilityInfo,
  Animated,
  Image,
  Pressable,
  StyleSheet,
} from "react-native";
import { companionAssets, type CompanionId } from "../theme/assets";

export function useReducedMotion() {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    let active = true;
    let changed = false;
    const subscription = AccessibilityInfo.addEventListener(
      "reduceMotionChanged",
      (value) => {
        changed = true;
        setReduced(value);
      },
    );
    void AccessibilityInfo.isReduceMotionEnabled()
      .then((value) => {
        if (active && !changed) setReduced(value);
      })
      .catch(() => {});
    return () => {
      active = false;
      subscription.remove();
    };
  }, []);
  return reduced;
}

// Keep room controls above every animated companion depth.
export const HOME_SCENE_OVERLAY_Z = 1002;

export function HomeCompanion({
  id,
  index,
  phase,
  layer,
  selected,
  sceneWidth,
  sceneHeight,
  onSelect,
}: {
  id: CompanionId;
  index: number;
  phase: Animated.Value;
  layer: number;
  selected: boolean;
  sceneWidth: number;
  sceneHeight: number;
  onSelect: () => void;
}) {
  // All three companions follow one continuous cyclic position, so dragging
  // and settling keep position, size, shadow and stacking synchronized.
  const base = Math.min(sceneWidth * 0.64, sceneHeight * 1.44 * 0.64);
  const rearScale = 0.38 / 0.64;
  const motion = useMemo(() => {
    // Normalize twice: native backends differ on modulo of negative numbers.
    const position = Animated.modulo(
      Animated.add(Animated.modulo(Animated.subtract(phase, index), 3), 3),
      3,
    );
    const x = position.interpolate({
      inputRange: [0, 1, 2, 3],
      outputRange: [0.5, 0.21, 0.79, 0.5],
    });
    const depth = position.interpolate({
      inputRange: [0, 1, 2, 3],
      outputRange: [1, 0, 0, 1],
    });
    return {
      x: Animated.subtract(Animated.multiply(x, sceneWidth), base / 2),
      y: depth.interpolate({
        inputRange: [0, 1],
        outputRange: [
          sceneHeight * 0.68 - base / 2 - base * rearScale * 0.42,
          sceneHeight * 0.93 - base / 2 - base * 0.42,
        ],
      }),
      scale: depth.interpolate({
        inputRange: [0, 1],
        outputRange: [rearScale, 1],
      }),
      shadow: depth.interpolate({
        inputRange: [0, 1],
        outputRange: ["#37291750", "#37291769"],
      }),
    };
  }, [phase, index, sceneWidth, sceneHeight, base]);
  return (
    <Animated.View
      pointerEvents="box-none"
      testID={`companion-${id}`}
      style={{
        position: "absolute",
        left: 0,
        top: 0,
        width: base,
        height: base,
        zIndex: layer,
        transform: [
          { translateX: motion.x },
          { translateY: motion.y },
          { scale: motion.scale },
        ],
      }}
    >
      <Animated.View
        pointerEvents="none"
        style={[styles.shadow, { backgroundColor: motion.shadow }]}
      />
      <Image
        source={companionAssets[id].body}
        style={styles.art}
        accessible={false}
        pointerEvents="none"
      />
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Choose ${companionAssets[id].name}`}
        accessibilityState={{ selected }}
        aria-pressed={selected}
        onPress={onSelect}
        style={styles.hit}
      />
    </Animated.View>
  );
}
const styles = StyleSheet.create({
  art: { width: "100%", height: "100%", resizeMode: "contain" },
  hit: {
    position: "absolute",
    left: "12%",
    right: "12%",
    top: "6%",
    bottom: "7%",
    borderRadius: 999,
  },
  shadow: {
    position: "absolute",
    left: "24%",
    bottom: "5%",
    width: "52%",
    height: "6%",
    borderRadius: 999,
    opacity: 0.45,
    boxShadow: "0px 0px 4px rgba(55,41,23,0.2)",
  },
});
