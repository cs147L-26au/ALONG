import { useRouter } from "expo-router";
import {
  Image,
  Pressable,
  StyleSheet,
  useWindowDimensions,
  View,
} from "react-native";
import { navigationAssets } from "../theme/assets";
import { colors } from "../theme/theme";
import { DiscoverySymbol } from "./DiscoverySymbol";
import { Text } from "./ui";

export function DiscoveryNavigation({
  collections = false,
}: {
  collections?: boolean;
}) {
  const router = useRouter();
  const { width } = useWindowDimensions();
  return (
    <View style={[styles.header, width <= 350 && { paddingHorizontal: 14 }]}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Go back"
        onPress={() =>
          router.canGoBack() ? router.back() : router.dismissTo("/")
        }
        style={styles.nav}
      >
        <Image
          source={navigationAssets.back}
          style={styles.art}
          accessible={false}
        />
      </Pressable>
      {collections && (
        <View style={styles.collections}>
          {(
            [
              ["Library", "library", "/discover/library"],
              ["History", "history", "/discover/history"],
            ] as const
          ).map(([label, symbol, path]) => (
            <Pressable
              key={label}
              accessibilityRole="button"
              accessibilityLabel={label}
              onPress={() => router.push(path)}
              style={[
                styles.destination,
                width <= 365 && { paddingHorizontal: 5, gap: 3 },
              ]}
            >
              <DiscoverySymbol name={symbol} size={22} />
              <Text style={styles.label}>{label}</Text>
            </Pressable>
          ))}
        </View>
      )}
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Go home"
        onPress={() => router.dismissTo("/")}
        style={styles.nav}
      >
        <Image
          source={navigationAssets.home}
          style={styles.art}
          accessible={false}
        />
      </Pressable>
    </View>
  );
}
const styles = StyleSheet.create({
  header: {
    width: "100%",
    maxWidth: 600,
    alignSelf: "center",
    paddingHorizontal: 20,
    paddingVertical: 8,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 4,
  },
  nav: {
    width: 52,
    height: 52,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.card,
    alignItems: "center",
    justifyContent: "center",
  },
  art: { width: 34, height: 34, resizeMode: "contain" },
  collections: { flexDirection: "row", gap: 6, flexShrink: 1 },
  destination: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    minHeight: 44,
    gap: 7,
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.card,
  },
  label: { fontSize: 14, lineHeight: 19, fontWeight: "600" },
});
