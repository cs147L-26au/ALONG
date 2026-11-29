import { useEffect, useMemo, useRef, useState } from "react";
import {
  AccessibilityInfo,
  Animated,
  Easing,
  Image,
  Platform,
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
  selected,
  next,
  sceneWidth,
  sceneHeight,
  reducedMotion,
  onSelect,
}: {
  id: CompanionId;
  selected: boolean;
  next: boolean;
  sceneWidth: number;
  sceneHeight: number;
  reducedMotion: boolean;
  onSelect: () => void;
}) {
  // A normalized seat keeps movement, size, shadow and stacking on the same
  // native-driven depth value, including when a selection interrupts a transition.
  const base = Math.min(sceneWidth * 0.64, sceneHeight * 1.44 * 0.64);
  const rearScale = 0.38 / 0.64;
  const targetX = selected ? 0.5 : next ? 0.79 : 0.21;
  const targetDepth = selected ? 1 : 0;
  const seat = useRef(new Animated.ValueXY({ x: targetX, y: targetDepth })).current;
  const motion = useMemo(() => {
    const layer = seat.y.interpolate({ inputRange: [0, 1], outputRange: [1, 1001] });
    return {
      x: Animated.subtract(Animated.multiply(seat.x, sceneWidth), base / 2),
      y: seat.y.interpolate({
        inputRange: [0, 1],
        outputRange: [
          sceneHeight * 0.68 - base / 2 - base * rearScale * 0.42,
          sceneHeight * 0.93 - base / 2 - base * 0.42,
        ],
      }),
      scale: seat.y.interpolate({
        inputRange: [0, 1],
        outputRange: [rearScale, 1],
      }),
      // zIndex must be an integer on web. Floor the animated value within the
      // animation graph; no JS listeners, delayed callbacks or per-frame renders.
      layer: Animated.subtract(layer, Animated.modulo(layer, 1)),
      shadow: seat.y.interpolate({
        inputRange: [0, 1],
        outputRange: ["#37291750", "#37291769"],
      }),
    };
  }, [seat, sceneWidth, sceneHeight, base]);
  useEffect(() => {
    seat.stopAnimation();
    if (reducedMotion) {
      seat.setValue({ x: targetX, y: targetDepth });
      return;
    }
    const animation = Animated.timing(seat, {
      toValue: { x: targetX, y: targetDepth },
      duration: 270,
      easing: Easing.bezier(0.42, 0, 0.58, 1),
      useNativeDriver: Platform.OS !== "web",
    });
    animation.start();
    return () => animation.stop();
  }, [targetX, targetDepth, seat, reducedMotion]);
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
        zIndex: motion.layer,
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
