import { useEffect, useRef, useState, type RefObject } from "react";
import { Pressable, ScrollView, StyleSheet, View, type HostInstance } from "react-native";
import { validateDuration } from "../domain/session";
import { colors, shared } from "../theme/theme";
import { Button, Icon, Text } from "./ui";
import { DurationWheel } from "./DurationWheel";
import { useAccessibilityFocus } from "../hooks/useAccessibilityFocus";
import { BottomSheet } from "./BottomSheet";

const minuteValues = Array.from({ length: 61 }, (_, index) => index);
const allSeconds = Array.from({ length: 60 }, (_, index) => index);
const firstMinuteSeconds = allSeconds.slice(15);
const maximumMinuteSeconds = [0];

export function DurationEditor({
  visible,
  value,
  onClose,
  onSave,
  opener,
}: {
  visible: boolean;
  value: number | null;
  onClose: () => void;
  onSave: (seconds: number | null) => void;
  opener: RefObject<HostInstance | null>;
}) {
  const focus = useAccessibilityFocus(visible, opener);
  const lastTimed = useRef(value ?? 120);
  const [draft, setDraft] = useState(value ?? 120);
  const [untimed, setUntimed] = useState(value === null);
  const [moving, setMoving] = useState({ minutes: false, seconds: false });
  const movingRef = useRef({ minutes: false, seconds: false });
  const movingMinutes = (busy: boolean) => { movingRef.current.minutes = busy; setMoving(current => current.minutes === busy ? current : { ...current, minutes: busy }); };
  const movingSeconds = (busy: boolean) => { movingRef.current.seconds = busy; setMoving(current => current.seconds === busy ? current : { ...current, seconds: busy }); };

  useEffect(() => {
    if (visible) {
      if (value !== null) lastTimed.current = value;
      setDraft(value ?? lastTimed.current);
      setUntimed(value === null);
    }
  }, [visible, value]);

  const minutes = Math.floor(draft / 60);
  const seconds = draft % 60;
  const secondValues =
    minutes === 60
      ? maximumMinuteSeconds
      : minutes === 0
        ? firstMinuteSeconds
        : allSeconds;
  const changeMinutes = (next: number) => {
    // Restrict the seconds wheel to valid choices at both duration limits.
    setDraft((current) => {
      const currentSeconds = current % 60;
      return (
        next * 60 +
        (next === 60
          ? 0
          : next === 0
            ? Math.max(15, currentSeconds)
            : currentSeconds)
      );
    });
  };
  const save = () => {
    if (movingRef.current.minutes || movingRef.current.seconds) return;
    lastTimed.current = validateDuration(draft);
    onSave(untimed ? null : draft);
  };

  return (
    <BottomSheet visible={visible} onClose={onClose} onPresented={focus.afterLayout} onDismiss={focus.onDismiss}>
          <ScrollView scrollEnabled={!moving.minutes && !moving.seconds} style={{ flexShrink: 1 }} contentContainerStyle={styles.content} bounces={false}>
            <View style={[shared.row, { justifyContent: "space-between" }]}>
              <Text ref={node => { focus.heading.current = node; }} accessible variant="heading" accessibilityRole="header">
                Edit time
              </Text>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Cancel editing time"
                onPress={onClose}
                style={styles.close}
              >
                <Icon name="close" />
              </Pressable>
            </View>
            <View style={styles.wheels}>
              <DurationWheel
                label="Minutes"
                values={minuteValues}
                value={minutes}
                disabled={untimed}
                onInteractionChange={movingMinutes}
                onChange={changeMinutes}
              />
              <Text accessible={false} importantForAccessibility="no" style={styles.separator}>:</Text>
              <DurationWheel
                key={
                  minutes === 60
                    ? "maximum"
                    : minutes === 0
                      ? "first-minute"
                      : "seconds"
                }
                label="Seconds"
                values={secondValues}
                value={seconds}
                onInteractionChange={movingSeconds}
                disabled={untimed}
                onChange={(next) =>
                  setDraft((current) => {
                    const currentMinutes = Math.floor(current / 60);
                    return (
                      currentMinutes * 60 +
                      (currentMinutes === 60
                        ? 0
                        : currentMinutes === 0
                          ? Math.max(15, next)
                          : next)
                    );
                  })
                }
              />
            </View>
            <Text variant="small">Choose 15 seconds to 60 minutes.</Text>
            <Pressable
              accessibilityRole="checkbox"
              accessibilityLabel="No timer"
              accessibilityState={{ checked: untimed }}
              aria-checked={untimed}
              onPress={() => setUntimed((current) => !current)}
              style={styles.untimed}
            >
              <View style={[styles.checkbox, untimed && styles.checked]}>
                {untimed && <Icon name="check" size={18} color={colors.card} />}
              </View>
              <Text>No timer</Text>
            </Pressable>
            <Button label="Save time" disabled={moving.minutes || moving.seconds} onPress={save} />
            <Button label="Cancel" secondary onPress={onClose} />
          </ScrollView>
    </BottomSheet>
  );
}

const styles = StyleSheet.create({
  content: { gap: 16, paddingHorizontal: 24 },
  close: {
    width: 48,
    height: 48,
    alignItems: "center",
    justifyContent: "center",
  },
  wheels: { flexDirection: "row", alignItems: "center", gap: 12 },
  separator: {
    fontFamily: "Lora",
    fontSize: 26,
    lineHeight: 32,
    paddingTop: 28,
  },
  untimed: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    minHeight: 48,
  },
  checkbox: {
    width: 24,
    height: 24,
    borderWidth: 1,
    borderColor: colors.text,
    borderRadius: 5,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.card,
  },
  checked: { backgroundColor: colors.primary },
});
