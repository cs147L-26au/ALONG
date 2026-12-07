import { useEffect, useMemo, useRef } from "react";
import {
  Animated,
  Platform,
  StyleSheet,
  View,
  type ScrollViewInstance,
} from "react-native";
import { colors } from "../theme/theme";
import { Text } from "./ui";
import { WheelScrollController, WHEEL_ROW_HEIGHT as ROW_HEIGHT, WHEEL_PADDING as PADDING, WHEEL_VIEWPORT_HEIGHT as VIEWPORT } from "../domain/durationWheel";

export type DurationWheelProps = {
  label: string;
  values: readonly number[];
  value: number;
  disabled: boolean;
  onChange: (value: number) => void;
  onInteractionChange?: (busy: boolean) => void;
};

/** Native inertia and a clipped, native-driven bold strip share the same offset. */
export function DurationWheel({ label, values, value, disabled, onChange, onInteractionChange }: DurationWheelProps) {
  const scroll = useRef<ScrollViewInstance>(null);
  const index = Math.max(0, values.indexOf(value));
  const scrollY = useRef(new Animated.Value(index * ROW_HEIGHT)).current;
  const callbacks = useRef({ onChange, onInteractionChange });
  callbacks.current = { onChange, onInteractionChange };
  const initialized = useRef(false);
  const acknowledged = useRef(value);
  const controller = useMemo(() => new WheelScrollController(values, {
    commit: next => {
      acknowledged.current = next;
      callbacks.current.onChange(next);
    },
    busy: busy => callbacks.current.onInteractionChange?.(busy),
    align: (offset, animated) => {
      if (!animated) scrollY.setValue(offset);
      scroll.current?.scrollTo({ y: offset, animated });
    },
  }), [values, scrollY]);
  const onScroll = useMemo(() => Animated.event([{ nativeEvent: { contentOffset: { y: scrollY } } }], {
    useNativeDriver: Platform.OS !== "web",
    listener: (event: { nativeEvent: { contentOffset: { y: number } } }) => controller.move(event.nativeEvent.contentOffset.y),
  }), [controller, scrollY]);
  const selectedTranslation = useMemo(() => Animated.multiply(scrollY, -1), [scrollY]);
  useEffect(() => { controller.activate(); return () => controller.dispose(); }, [controller]);
  const synchronize = () => {
    const offset = index * ROW_HEIGHT;
    controller.sync(offset);
    scrollY.setValue(offset);
    scroll.current?.scrollTo({ y: offset, animated: false });
    acknowledged.current = value;
  };
  useEffect(() => {
    // Our settled commit is an acknowledgement, never a command to scroll.
    // In-flight native frames cannot race an older React value into scrollTo.
    if (acknowledged.current !== value || disabled) synchronize();
  }, [value, disabled, controller]);
  const rows = useMemo(() => values.map(item => (
    <View key={item} style={styles.row}>
      <Text style={[styles.number, styles.unselected]}>{String(item).padStart(2, "0")}</Text>
    </View>
  )), [values]);
  const selectedRows = useMemo(() => values.map(item => (
    <View key={item} style={styles.row}>
      <Text style={styles.number}>{String(item).padStart(2, "0")}</Text>
    </View>
  )), [values]);

  return <View style={styles.column}>
    <Text accessible={false} importantForAccessibility="no" style={styles.label}>{label}</Text>
    <View accessible accessibilityRole="adjustable" accessibilityLabel={label}
      accessibilityValue={{ min: values[0], max: values[values.length - 1], now: value, text: `${value} ${value === 1 ? label.toLowerCase().slice(0, -1) : label.toLowerCase()}` }}
      accessibilityState={{ disabled }} accessibilityActions={[{ name: "increment" }, { name: "decrement" }]}
      onAccessibilityAction={event => {
        const action = event.nativeEvent.actionName;
        if (disabled || (action !== "increment" && action !== "decrement")) return;
        const step = action === "increment" ? 1 : -1;
        const next = values[Math.max(0, Math.min(values.length - 1, index + step))];
        if (next === value) return;
        controller.sync(index * ROW_HEIGHT);
        callbacks.current.onChange(next);
      }} style={[styles.wheel, disabled && styles.disabled]}>
      <View style={styles.viewport}>
        <Animated.ScrollView ref={scroll} style={styles.scroll} contentContainerStyle={styles.rows}
          showsVerticalScrollIndicator={false} scrollEnabled={!disabled && values.length > 1}
          nestedScrollEnabled disableScrollViewPanResponder bounces={false}
          automaticallyAdjustContentInsets={false} contentInsetAdjustmentBehavior="never"
          snapToInterval={ROW_HEIGHT} snapToAlignment="start" decelerationRate="normal"
          disableIntervalMomentum={false} directionalLockEnabled scrollsToTop={false} scrollEventThrottle={16}
          onContentSizeChange={() => {
            if (!initialized.current) { initialized.current = true; synchronize(); }
          }}
          onTouchStart={() => { if (!disabled) controller.begin(); }}
          onScrollBeginDrag={() => { if (!disabled) controller.begin(); }}
          onTouchEnd={() => controller.release()}
          onScrollEndDrag={event => controller.release(event.nativeEvent.contentOffset.y)}
          onMomentumScrollBegin={() => controller.momentumBegin()}
          onMomentumScrollEnd={event => controller.momentumEnd(event.nativeEvent.contentOffset.y)}
          onScroll={onScroll}
          accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
          {rows}
        </Animated.ScrollView>
        <View pointerEvents="none" accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={styles.selection}>
          <Animated.View style={{ transform: [{ translateY: selectedTranslation }] }}>
            {selectedRows}
          </Animated.View>
          <View style={styles.selectionOutline} />
        </View>
      </View>
    </View>
  </View>;
}
const styles = StyleSheet.create({
  column: { flex: 1, minWidth: 0, gap: 8 },
  label: { fontSize: 14, lineHeight: 20, textAlign: "center" },
  wheel: { borderWidth: 1, borderColor: colors.border, borderRadius: 18, overflow: "hidden", backgroundColor: colors.card },
  viewport: { height: VIEWPORT, overflow: "hidden" },
  scroll: { height: VIEWPORT },
  rows: { paddingVertical: PADDING },
  row: { height: ROW_HEIGHT, alignItems: "center", justifyContent: "center" },
  number: { fontFamily: "Inter", fontSize: 24, lineHeight: 32, fontVariant: ["tabular-nums"], fontWeight: "500", includeFontPadding: false },
  unselected: { color: colors.muted, opacity: 0.5, fontWeight: "400" },
  selection: { position: "absolute", top: PADDING, left: 0, right: 0, height: ROW_HEIGHT, overflow: "hidden", backgroundColor: colors.sage },
  selectionOutline: { position: "absolute", top: 0, bottom: 0, left: 0, right: 0, borderTopWidth: 1, borderBottomWidth: 1, borderColor: colors.border },
  disabled: { opacity: 0.45 },
});
