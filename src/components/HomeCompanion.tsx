import { useEffect, useRef, useState } from "react";
import {
  AccessibilityInfo,
  Animated,
  Easing,
  Image,
  Platform,
  Pressable,
  StyleSheet,
  View,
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
  // Fixed artwork bounds let native transforms animate position, size and hit target together.
  const base = Math.min(sceneWidth * 0.64, sceneHeight * 1.44 * 0.64);
  const size = selected ? base : (base * 0.38) / 0.64;
  const x = sceneWidth * (selected ? 0.5 : next ? 0.79 : 0.21) - base / 2;
  const y = sceneHeight * (selected ? 0.93 : 0.68) - base / 2 - size * 0.42;
  const scale = size / base;
  const position = useRef(new Animated.ValueXY({ x, y })).current;
  const zoom = useRef(new Animated.Value(scale)).current;
  useEffect(() => {
    position.stopAnimation();
    zoom.stopAnimation();
    if (reducedMotion) {
      position.setValue({ x, y });
      zoom.setValue(scale);
      return;
    }
    const config = {
      duration: 270,
      easing: Easing.bezier(0.42, 0, 0.58, 1),
      useNativeDriver: Platform.OS !== "web",
    };
    const animation = Animated.parallel([
      Animated.timing(position, { ...config, toValue: { x, y } }),
      Animated.timing(zoom, { ...config, toValue: scale }),
    ]);
    animation.start();
    return () => animation.stop();
  }, [x, y, scale, position, zoom, reducedMotion]);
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
        zIndex: selected ? 2 : 1,
        transform: [...position.getTranslateTransform(), { scale: zoom }],
      }}
    >
      <View
        pointerEvents="none"
        style={[
          styles.shadow,
          { backgroundColor: selected ? "#37291769" : "#37291750" },
        ]}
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
