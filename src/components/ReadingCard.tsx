import { useCallback, useEffect, useRef, useSyncExternalStore } from "react";
import { useFocusEffect } from "expo-router";
import {
  ActivityIndicator, Modal, Pressable, ScrollView, StyleSheet, type HostInstance,
  useWindowDimensions, View,
} from "react-native";
import { announceAccessibility, useAccessibilityFocus } from "../hooks/useAccessibilityFocus";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { readingStore } from "../services/readingStore";
import { colors, shared } from "../theme/theme";
import { Button, Icon, Text } from "./ui";

export function ReadingCard({ scope, label = "Find something to read", enabled = true }: {
  scope: string;
  label?: string;
  enabled?: boolean;
}) {
  const state = useSyncExternalStore(readingStore.subscribe, readingStore.getSnapshot, readingStore.getSnapshot);
  const { height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const close = useCallback(() => readingStore.close(scope), [scope]);
  useFocusEffect(useCallback(() => close, [close]));
  useEffect(() => { if (!enabled) close(); }, [enabled, close]);
  const visible = enabled && state.viewer === scope;
  const opener = useRef<HostInstance | null>(null);
  const focus = useAccessibilityFocus(visible, opener);
  const lastTitle = useRef<{ title?: string } | null>(null);
  const title = state.poem?.title;
  useEffect(() => {
    if (!visible) {
      lastTitle.current = null;
      return;
    }
    if (lastTitle.current && title && title !== lastTitle.current.title) {
      announceAccessibility(`Poem available. ${title}.`);
    }
    lastTitle.current = { title };
  }, [visible, title]);

  return (
    <>
      <Button ref={node => { opener.current = node; }} secondary label={label} disabled={!enabled}
        onPress={() => readingStore.open(scope)} icon={<Icon name="library" size={20} />} />
      <Modal visible={visible} transparent animationType="fade" onRequestClose={close} onShow={focus.afterLayout} onDismiss={focus.onDismiss}>
        <View style={[styles.overlay, { paddingTop: insets.top + 24, paddingBottom: insets.bottom + 24 }]}>
          <Pressable style={StyleSheet.absoluteFill} onPress={close}
            accessible={false} accessibilityElementsHidden importantForAccessibility="no-hide-descendants" focusable={false} />
          <View accessibilityViewIsModal onAccessibilityEscape={close} style={[shared.card, styles.dialog,
            { maxHeight: Math.max(240, height - insets.top - insets.bottom - 48) }]}>
            <View style={styles.header}>
              <Text ref={node => { focus.heading.current = node; }} accessible variant="heading" accessibilityRole="header" style={{ flex: 1 }}>Something to read</Text>
              <Pressable onPress={close} accessibilityRole="button" accessibilityLabel="Close reading"
                style={styles.close}><Icon name="close" /></Pressable>
            </View>
            <ScrollView style={{ flexShrink: 1 }} contentContainerStyle={styles.poem}
              key={state.poem ? `${state.poem.author}:${state.poem.title}` : "empty"}>
              {state.poem ? <>
                <Text variant="heading" accessibilityRole="header">{state.poem.title}</Text>
                <Text variant="small">By {state.poem.author}</Text>
                <Text>{state.poem.lines.join("\n")}</Text>
                <Text variant="small">From PoetryDB</Text>
              </> : <View style={styles.empty}>
                {state.loading && <ActivityIndicator color={colors.primary} />}
                <Text>{state.loading ? "Finding a poem…" : "You can also read something you’ve brought along."}</Text>
              </View>}
            </ScrollView>
            {state.loading && state.poem && <View style={shared.row}>
              <ActivityIndicator color={colors.primary} /><Text variant="small" accessibilityLiveRegion="polite">Finding another poem…</Text>
            </View>}
            {state.error && <Text variant="small" accessibilityRole="alert">{state.error}</Text>}
            <Button secondary label={state.poem ? "Refresh · Another poem" : state.loading ? "Finding a poem…" : "Try again"}
              icon={<Icon name="refresh" size={20} />} disabled={state.loading}
              onPress={() => { void readingStore.refresh(scope); }} />
          </View>
        </View>
      </Modal>
    </>
  );
}

export default ReadingCard;
const styles = StyleSheet.create({
  overlay: { flex: 1, paddingHorizontal: 24, justifyContent: "center", alignItems: "center", backgroundColor: "#18211470" },
  dialog: { width: "100%", maxWidth: 440, gap: 16, flexShrink: 1 },
  header: { flexDirection: "row", alignItems: "center", gap: 8 },
  close: { width: 44, height: 44, alignItems: "center", justifyContent: "center" },
  poem: { gap: 14, paddingBottom: 4 },
  empty: { minHeight: 160, justifyContent: "center", gap: 14 },
});
