import { useRef, useState, type ComponentRef } from "react";
import { Image, Modal, StyleSheet, View } from "react-native";
import { useRouter } from "expo-router";
import { useJournal } from "../state/JournalProvider";
import { formatArchiveDay } from "../domain/journal";
import { navigationAssets } from "../theme/assets";
import { colors, shared } from "../theme/theme";
import { useAccessibilityFocus } from "../hooks/useAccessibilityFocus";
import { Button, Text } from "./ui";
const clearStyle = { backgroundColor: "#F6DEDB", borderColor: "#D3A6A0", minHeight: 58 };
export function JournalActions({ dayKey }: { dayKey: string }) {
  const router = useRouter();
  const { journal, ready, busy, error, clearDay } = useJournal();
  const clearOpener = useRef<ComponentRef<typeof Button>>(null);
  const doneButton = useRef<ComponentRef<typeof Button>>(null);
  const [target, setTarget] = useState<string | null>(null);
  const focus = useAccessibilityFocus(target !== null, clearOpener, doneButton);
  const close = () => { if (!busy) setTarget(null); };
  return <View style={{ gap: 8 }}>
    <Button ref={doneButton} secondary label="Done for now" style={{ minHeight: 58 }} icon={<Image source={navigationAssets.goodbye} accessible={false} style={{ width: 27, height: 27, resizeMode: "contain" }} />} onPress={() => router.dismissTo("/")} />
    {ready && journal.entries.some(entry => entry.dayKey === dayKey) && <Button ref={clearOpener} secondary label="Clear journal entries" style={clearStyle} disabled={busy} onPress={() => setTarget(dayKey)} />}
    <Modal visible={target !== null} transparent animationType="fade" onRequestClose={close} onShow={focus.afterLayout} onDismiss={focus.onDismiss}>
      <View style={styles.overlay}>
        <View accessibilityViewIsModal onAccessibilityEscape={close} style={[shared.card, styles.dialog]}>
          <Text ref={node => { focus.heading.current = node; }} accessible variant="heading" accessibilityRole="header">Clear journal entries for {target && formatArchiveDay(target)}?</Text>
          <Text>This removes the moments and replies for this date. Your other dates will stay in your journal.</Text>
          {error && <Text variant="small" accessibilityRole="alert">{error}</Text>}
          <Button secondary label="Keep entries" disabled={busy} style={{ minHeight: 58 }} onPress={close} />
          <Button secondary label="Clear entries" disabled={busy} style={clearStyle} onPress={async () => { if (target && await clearDay(target)) setTarget(null); }} />
        </View>
      </View>
    </Modal>
  </View>;
}
export function JournalStatus() {
  const { error, ready, busy, retry } = useJournal();
  return <>
    {!ready && !error && <Text variant="small" accessibilityRole="status">Loading your day…</Text>}
    {error && <Text accessibilityRole="alert" variant="small">{error}</Text>}
    {!ready && error && <Button secondary label="Try loading again" disabled={busy} onPress={() => { void retry(); }} />}
  </>;
}
const styles = StyleSheet.create({
  overlay: { flex: 1, padding: 24, alignItems: "center", justifyContent: "center", backgroundColor: "#18211470" },
  dialog: { maxWidth: 380, width: "100%", gap: 18 },
});
