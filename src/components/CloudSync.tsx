import { useEffect, useSyncExternalStore } from "react";
import { AppState } from "react-native";
import { getSupabaseClient } from "../services/supabase";
import { userStorage } from "../storage/userStorage";
import { Button, Text } from "./ui";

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

export function CloudSyncNotice() {
  const status = useSyncExternalStore(userStorage.subscribe, userStorage.getStatus, userStorage.getStatus);
  if (!status.message) return null;
  return <>
    <Text variant="small" accessibilityRole="status">{status.message}</Text>
    {status.state === "offline" && <Button secondary label="Retry cloud sync" onPress={() => { void userStorage.sync(); }} />}
  </>;
}
