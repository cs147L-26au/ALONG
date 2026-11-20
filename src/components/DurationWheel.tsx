import { useEffect, useRef } from "react";
import {
  ScrollView,
  StyleSheet,
  View,
  type ScrollViewInstance,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
} from "react-native";
import { colors } from "../theme/theme";
import { Text } from "./ui";

export type DurationWheelProps = {
  label: string;
  values: readonly number[];
  value: number;
  disabled: boolean;
  onChange: (value: number) => void;
};

const ROW_HEIGHT = 44;
const PADDING = ROW_HEIGHT * 2;

/** A five-row snapping wheel using only Expo Go's built-in native views. */
export function DurationWheel({
  label,
  values,
  value,
  disabled,
  onChange,
}: DurationWheelProps) {
  const scroll = useRef<ScrollViewInstance>(null);
  const interacting = useRef(false);
  const lastScrolledValue = useRef<number | null>(null);
  const index = Math.max(0, values.indexOf(value));
  const initialOffset = useRef({ x: 0, y: index * ROW_HEIGHT }).current;

  useEffect(() => {
    // Scrolling emits draft changes. Do not feed them back into scrollTo,
    // which would interrupt the user's drag or deceleration.
    if (lastScrolledValue.current !== value) {
      scroll.current?.scrollTo({ y: index * ROW_HEIGHT, animated: false });
    }
  }, [index, value, values]);
  useEffect(() => {
    interacting.current = false;
    scroll.current?.scrollTo({ y: index * ROW_HEIGHT, animated: false });
  }, [disabled]);

  const selectOffset = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    const next = Math.max(
      0,
      Math.min(
        values.length - 1,
        Math.round(event.nativeEvent.contentOffset.y / ROW_HEIGHT),
      ),
    );
    lastScrolledValue.current = values[next];
    onChange(values[next]);
  };
  const finish = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    if (interacting.current && !disabled) selectOffset(event);
    interacting.current = false;
  };

  return (
    <View style={styles.column}>
      <Text style={styles.label}>{label}</Text>
      <View
        accessible
        accessibilityRole="adjustable"
        accessibilityLabel={label}
        accessibilityValue={{
          min: values[0],
          max: values[values.length - 1],
          now: value,
          text: String(value).padStart(2, "0"),
        }}
        accessibilityState={{ disabled }}
        accessibilityActions={[{ name: "increment" }, { name: "decrement" }]}
        onAccessibilityAction={(event) => {
          if (disabled) return;
          lastScrolledValue.current = null;
          const step = event.nativeEvent.actionName === "increment" ? 1 : -1;
          onChange(
            values[Math.max(0, Math.min(values.length - 1, index + step))],
          );
        }}
        style={[styles.wheel, disabled && styles.disabled]}
      >
        <View pointerEvents="none" style={styles.selection} />
        <ScrollView
          ref={scroll}
          contentOffset={initialOffset}
          contentContainerStyle={styles.rows}
          showsVerticalScrollIndicator={false}
          scrollEnabled={!disabled && values.length > 1}
          nestedScrollEnabled
          bounces={false}
          snapToInterval={ROW_HEIGHT}
          snapToAlignment="start"
          decelerationRate="fast"
          scrollEventThrottle={16}
          onLayout={() =>
            scroll.current?.scrollTo({ y: index * ROW_HEIGHT, animated: false })
          }
          onScrollBeginDrag={() => {
            interacting.current = true;
          }}
          onMomentumScrollBegin={() => {
            interacting.current = true;
          }}
          onScroll={(event) => {
            if (!interacting.current || disabled) return;
            selectOffset(event);
          }}
          onScrollEndDrag={finish}
          onMomentumScrollEnd={finish}
          accessibilityElementsHidden
          importantForAccessibility="no-hide-descendants"
        >
          {values.map((item) => (
            <View key={item} style={styles.row}>
              <Text
                style={[styles.number, item !== value && styles.unselected]}
              >
                {String(item).padStart(2, "0")}
              </Text>
            </View>
          ))}
        </ScrollView>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  column: { flex: 1, minWidth: 0, gap: 8 },
  label: { fontSize: 14, lineHeight: 20, textAlign: "center" },
  wheel: {
    height: ROW_HEIGHT * 5,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 18,
    backgroundColor: colors.card,
  },
  rows: { paddingVertical: PADDING },
  row: { height: ROW_HEIGHT, alignItems: "center", justifyContent: "center" },
  number: {
    fontFamily: "Inter",
    fontSize: 24,
    lineHeight: 32,
    fontVariant: ["tabular-nums"],
    fontWeight: "500",
  },
  unselected: { color: colors.muted, opacity: 0.5, fontWeight: "400" },
  selection: {
    position: "absolute",
    top: PADDING,
    left: 0,
    right: 0,
    height: ROW_HEIGHT,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.sage,
  },
  disabled: { opacity: 0.45 },
});
