import { useEffect, useState } from "react";
import {
  Modal,
  Pressable,
  StyleSheet,
  Switch,
  TextInput,
  View,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { validateDuration } from "../domain/session";
import { colors, shared } from "../theme/theme";
import { Button, Icon, Text } from "./ui";

export function DurationEditor({
  visible,
  value,
  onClose,
  onSave,
}: {
  visible: boolean;
  value: number | null;
  onClose: () => void;
  onSave: (seconds: number | null) => void;
}) {
  const [minutes, setMinutes] = useState("2");
  const [seconds, setSeconds] = useState("0");
  const [untimed, setUntimed] = useState(false);
  const [error, setError] = useState("");
  useEffect(() => {
    if (visible) {
      setMinutes(String(Math.floor((value ?? 120) / 60)));
      setSeconds(String((value ?? 120) % 60));
      setUntimed(value === null);
      setError("");
    }
  }, [visible, value]);
  const save = () => {
    if (untimed) {
      onSave(null);
      return;
    }
    const m = /^\d+$/.test(minutes) ? Number(minutes) : NaN;
    const s = /^\d+$/.test(seconds) ? Number(seconds) : NaN;
    try {
      if (s > 59) throw new Error();
      onSave(validateDuration(m * 60 + s));
    } catch {
      setError(
        "Choose a time from 15 seconds to 60 minutes. Seconds must be 0–59.",
      );
    }
  };
  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        style={styles.overlay}
      >
        <View style={styles.sheet} accessibilityViewIsModal>
          <View style={[shared.row, { justifyContent: "space-between" }]}>
            <Text variant="heading" accessibilityRole="header">
              Activity duration
            </Text>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Close duration settings"
              onPress={onClose}
              style={styles.close}
            >
              <Icon name="close" />
            </Pressable>
          </View>
          <View style={shared.row}>
            <View style={{ flex: 1, gap: 8 }}>
              <Text>Minutes</Text>
              <TextInput
                accessibilityLabel="Minutes"
                keyboardType="number-pad"
                maxLength={2}
                editable={!untimed}
                value={minutes}
                onChangeText={setMinutes}
                selectTextOnFocus
                style={[styles.input, untimed && { opacity: 0.5 }]}
              />
            </View>
            <Text variant="heading">:</Text>
            <View style={{ flex: 1, gap: 8 }}>
              <Text>Seconds</Text>
              <TextInput
                accessibilityLabel="Seconds"
                keyboardType="number-pad"
                maxLength={2}
                editable={!untimed}
                value={seconds}
                onChangeText={setSeconds}
                selectTextOnFocus
                style={[styles.input, untimed && { opacity: 0.5 }]}
              />
            </View>
          </View>
          <View
            style={[
              shared.row,
              { justifyContent: "space-between", minHeight: 52 },
            ]}
          >
            <Text>No timer</Text>
            <Switch
              accessibilityLabel="No timer"
              value={untimed}
              onValueChange={setUntimed}
              trackColor={{ true: colors.primary }}
            />
          </View>
          {!!error && (
            <Text accessibilityRole="alert" style={{ color: colors.danger }}>
              {error}
            </Text>
          )}
          <Button label="Save time" onPress={save} />
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}
const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "#18211470",
    justifyContent: "flex-end",
  },
  sheet: {
    backgroundColor: colors.paper,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    padding: 24,
    paddingBottom: 40,
    gap: 20,
    width: "100%",
    maxWidth: 600,
    alignSelf: "center",
  },
  close: {
    width: 48,
    height: 48,
    alignItems: "center",
    justifyContent: "center",
  },
  input: {
    fontFamily: "Inter",
    color: colors.text,
    fontSize: 26,
    textAlign: "center",
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 18,
    padding: 14,
    minHeight: 60,
    backgroundColor: colors.card,
  },
});
