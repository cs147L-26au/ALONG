import { Stack } from "expo-router";
import { colors } from "../../theme/theme";
export const unstable_settings = { initialRouteName: "index" };
export default function DiscoveryLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        gestureEnabled: false,
        contentStyle: { backgroundColor: colors.paper },
      }}
    />
  );
}
