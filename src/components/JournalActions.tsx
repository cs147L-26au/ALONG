import { useState } from "react";
import { Image, Modal, StyleSheet, View } from "react-native";
import { useRouter } from "expo-router";
import { useJournal } from "../state/JournalProvider";
import { navigationAssets } from "../theme/assets";
import { colors, shared } from "../theme/theme";
import { CloudSyncNotice } from "./CloudSync";
import { Button, Text } from "./ui";
const clearStyle = { backgroundColor: "#F6DEDB", borderColor: "#D3A6A0", minHeight: 58 };
export function JournalActions() {
  const router = useRouter();
  const { journal, busy, error, clear } = useJournal();
  const [confirming, setConfirming] = useState(false);
  const close = () => { if (!busy) setConfirming(false); };
  return <View style={{ gap: 8 }}>
    <Button secondary label="Done for now" style={{ minHeight: 58 }} icon={<Image source={navigationAssets.goodbye} accessible={false} style={{ width: 27, height: 27, resizeMode: "contain" }} />} onPress={() => router.dismissTo("/")} />
    {(journal.entries.length > 0 || error) && <Button secondary label="Clear journal entries" style={clearStyle} disabled={busy} onPress={() => setConfirming(true)} />}
    <Modal visible={confirming} transparent animationType="fade" onRequestClose={close}>
      <View style={styles.overlay}>
        <View accessibilityViewIsModal onAccessibilityEscape={close} style={[shared.card, styles.dialog]}>
          <Text variant="heading" accessibilityRole="header">Clear all journal entries?</Text>
          <Text>This removes every journal entry and mood check-in saved in this page.</Text>
          {error && <Text variant="small" accessibilityRole="alert">{error}</Text>}
          <Button secondary label="Keep entries" disabled={busy} style={{ minHeight: 58 }} onPress={close} />
          <Button secondary label="Clear entries" disabled={busy} style={clearStyle} onPress={async () => { if (await clear()) setConfirming(false); }} />
        </View>
      </View>
    </Modal>
  </View>;
}
export function JournalStatus() {
  const { error, ready, busy, retry } = useJournal();
  return <>
    <CloudSyncNotice />
    {!ready && !error && <Text variant="small" accessibilityRole="status">Loading your day…</Text>}
    {error && <Text accessibilityRole="alert" variant="small">{error}</Text>}
    {!ready && error && <Button secondary label="Try loading again" disabled={busy} onPress={() => { void retry(); }} />}
  </>;
}
const styles = StyleSheet.create({
  overlay: { flex: 1, padding: 24, alignItems: "center", justifyContent: "center", backgroundColor: "#18211470" },
  dialog: { maxWidth: 380, width: "100%", gap: 18 },
});
