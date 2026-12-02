import { Stack } from "expo-router";
import { useFonts } from "expo-font";
import { StatusBar } from "expo-status-bar";
import { useEffect } from "react";
import * as SplashScreen from "expo-splash-screen";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { JournalProvider } from "../state/JournalProvider";
import { AlongProvider } from "../state/AlongProvider";
import { fontAssets } from "../theme/assets";
import { CloudSyncLifecycle } from "../components/CloudSync";
import { LiveSceneProvider } from "../components/LiveScene";
import { colors } from "../theme/theme";

void SplashScreen.preventAutoHideAsync();
export default function RootLayout() {
  const [loaded, error] = useFonts({
    Inter: fontAssets.inter,
    Lora: fontAssets.lora,
    InterHomeAction: fontAssets.homeAction,
    LoraHomeCompanion: fontAssets.homeCompanion,
  });
  useEffect(() => {
    if (loaded || error) void SplashScreen.hideAsync();
  }, [loaded, error]);
  if (!loaded && !error) return null;
  return (
    <SafeAreaProvider>
      <CloudSyncLifecycle />
      <AlongProvider>
        <JournalProvider>
        <StatusBar style="dark" />
        <LiveSceneProvider>
        <Stack
          screenOptions={{
            headerShown: false,
            gestureEnabled: false,
            contentStyle: { backgroundColor: colors.paper },
            animation: "slide_from_right",
          }}
        >
          <Stack.Screen name="index" />
          <Stack.Screen name="discover" />
          <Stack.Screen name="friends" />
          <Stack.Screen name="invite" />
          <Stack.Screen name="my-day" />
          <Stack.Screen name="read-my-day" />
          <Stack.Screen name="companion/[id]" />
          <Stack.Screen name="activity/[id]" />
          <Stack.Screen name="session" options={{ gestureEnabled: false }} />
          <Stack.Screen name="result" options={{ gestureEnabled: false }} />
        </Stack>
        </LiveSceneProvider>
        </JournalProvider>
      </AlongProvider>
    </SafeAreaProvider>
  );
}
