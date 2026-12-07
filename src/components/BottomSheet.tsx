import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { AccessibilityInfo, Animated, Modal, PanResponder, Platform, Pressable, StyleSheet, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { colors } from "../theme/theme";

/** Fixed backdrop with a separately animated, reusable sheet. Only the handle drags. */
export function BottomSheet({ visible, onClose, onPresented, onDismiss, children }: { visible: boolean; onClose: () => void; onPresented?: () => void; onDismiss?: () => void; children: ReactNode }) {
  const { height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const [mounted, setMounted] = useState(visible);
  const [reduceMotion, setReduceMotion] = useState(false);
  const presentedForOpen = useRef(false);
  const offset = useRef(new Animated.Value(height)).current;
  const opacity = useRef(new Animated.Value(0)).current;
  const closeRef = useRef(onClose);
  closeRef.current = onClose;
  const nativeDriver = Platform.OS !== "web";
  const motionRef = useRef(reduceMotion);
  motionRef.current = reduceMotion;
  const sheetHeight = useRef(height);
  useEffect(() => {
    let active = true;
    void AccessibilityInfo.isReduceMotionEnabled().then(v => { if (active) setReduceMotion(v); });
    const subscription = AccessibilityInfo.addEventListener("reduceMotionChanged", setReduceMotion);
    return () => { active = false; subscription.remove(); };
  }, []);
  useEffect(() => {
    if (!visible) presentedForOpen.current = false;
    if (visible && !mounted) { offset.setValue(height); opacity.setValue(0); setMounted(true); return; }
    if (!mounted) return;
    const animation = Animated.parallel([
      Animated.timing(offset, { toValue: visible ? 0 : sheetHeight.current + 24, duration: reduceMotion ? 0 : 240, useNativeDriver: nativeDriver }),
      Animated.timing(opacity, { toValue: visible ? 1 : 0, duration: reduceMotion ? 0 : 180, useNativeDriver: nativeDriver }),
    ]);
    animation.start(({ finished }) => {
      if (!finished) return;
      if (!visible) setMounted(false);
      else if (!presentedForOpen.current) {
        presentedForOpen.current = true;
        onPresented?.();
      }
    });
    return () => animation.stop();
  }, [visible, mounted, height, offset, opacity, reduceMotion, nativeDriver, onPresented]);
  const pan = useMemo(() => {
    const returnToTop = () => Animated.timing(offset, {
      toValue: 0, duration: motionRef.current ? 0 : 180, useNativeDriver: nativeDriver,
    }).start();
    return PanResponder.create({
      // Own touches from the beginning, only inside the dedicated handle strip.
      onStartShouldSetPanResponder: () => true,
      onStartShouldSetPanResponderCapture: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderGrant: () => offset.stopAnimation(),
      onPanResponderMove: (_, gesture) => offset.setValue(Math.max(0, gesture.dy)),
      onPanResponderRelease: (_, gesture) => {
        const threshold = Math.min(72, sheetHeight.current * 0.18);
        if (gesture.dy >= threshold || (gesture.dy > 16 && gesture.vy > 0.6)) {
          closeRef.current();
        } else returnToTop();
      },
      onPanResponderTerminate: returnToTop,
      onPanResponderTerminationRequest: () => false,
      onShouldBlockNativeResponder: () => true,
    });
  }, [offset, nativeDriver]);
  return <Modal visible={mounted} transparent animationType="none" onRequestClose={onClose} onDismiss={onDismiss}>
    <View style={styles.overlay} pointerEvents={visible ? "auto" : "none"}>
      <Animated.View style={[StyleSheet.absoluteFill, { opacity }]}>
        <Pressable testID="bottom-sheet-backdrop" accessible={false} accessibilityElementsHidden importantForAccessibility="no-hide-descendants" focusable={false} onPress={onClose} style={styles.backdrop} />
      </Animated.View>
      <Animated.View onLayout={event => { sheetHeight.current = event.nativeEvent.layout.height; }} accessibilityViewIsModal onAccessibilityEscape={onClose} style={[styles.sheet, { paddingBottom: Math.max(insets.bottom, 24), transform: [{ translateY: offset }] }]}>
        <View testID="bottom-sheet-handle" collapsable={false} {...pan.panHandlers} style={styles.handleArea} accessible={false}><View pointerEvents="none" style={styles.handle} /></View>
        {children}
      </Animated.View>
    </View>
  </Modal>;
}
const styles = StyleSheet.create({
  overlay: { flex: 1, justifyContent: "flex-end" },
  backdrop: { flex: 1, backgroundColor: "#18211470" },
  sheet: { backgroundColor: colors.paper, borderTopLeftRadius: 28, borderTopRightRadius: 28, width: "100%", maxWidth: 600, maxHeight: "92%", alignSelf: "center", overflow: "hidden" },
  handleArea: { height: 48, flexShrink: 0, width: "100%", touchAction: "none", alignItems: "center", justifyContent: "center" },
  handle: { width: 40, height: 4, borderRadius: 2, backgroundColor: colors.muted },
});
