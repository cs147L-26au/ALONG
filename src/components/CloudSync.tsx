import { useEffect, useState, useSyncExternalStore } from "react";
import { AppState, Pressable, StyleSheet, View } from "react-native";
import { getSupabaseClient } from "../services/supabase";
import { userStorage } from "../storage/userStorage";
import { colors } from "../theme/theme";
import { Text } from "./ui";

export function CloudSyncLifecycle() {
  useEffect(() => {
    const foreground = () => {
      if (AppState.currentState === "active") {
        getSupabaseClient()?.auth.startAutoRefresh();
        void userStorage.sync();
      } else getSupabaseClient()?.auth.stopAutoRefresh();
    };
    foreground();
    const listener = AppState.addEventListener("change", foreground);
    return () => { listener.remove(); getSupabaseClient()?.auth.stopAutoRefresh(); };
  }, []);
  return null;
}

export function CloudSyncFooter() {
  const status = useSyncExternalStore(userStorage.subscribe, userStorage.getStatus, userStorage.getStatus);
  const offline = status.state === "offline";
  const [canRetry, setCanRetry] = useState(false);
  useEffect(() => {
    setCanRetry(false);
    if (!offline) return;
    const timer = setTimeout(() => setCanRetry(true), 4000);
    return () => clearTimeout(timer);
  }, [offline]);

  if (!status.message) return null;
  return (
    <View style={styles.footer}>
      <Text variant="small" accessibilityRole="status" style={styles.message}>{status.message}</Text>
      {offline && canRetry && (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Retry cloud sync"
          onPress={() => { void userStorage.sync(); }}
          style={({ pressed }) => [styles.retry, pressed && styles.pressed]}
        >
          <Text variant="small" style={styles.retryLabel}>Retry</Text>
        </Pressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  footer: { flexDirection: "row", alignItems: "center", gap: 8, minHeight: 44 },
  message: { flex: 1 },
  retry: { minHeight: 44, minWidth: 44, justifyContent: "center", alignItems: "center" },
  retryLabel: { color: colors.text, fontWeight: "600", textDecorationLine: "underline" },
  pressed: { opacity: 0.65 },
});
