import { useLocalSearchParams, useRouter } from "expo-router";
import { Image, StyleSheet, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Button, Page, Text } from "../components/ui";
import { friendById } from "../data/companions";
import { unlockedCompanions } from "../domain/profile";
import { useAlong } from "../state/AlongProvider";
import { navigationAssets } from "../theme/assets";
import { colors } from "../theme/theme";
export default function CompanionScreen() {
  const { id, fromUnlock } = useLocalSearchParams<{ id: string | string[]; fromUnlock?: string }>();
  const friend = friendById(id);
  const router = useRouter();
  const { height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const { selectCompanion, profile } = useAlong();
  const back = () =>
    fromUnlock === "1" || !router.canGoBack() ? router.replace("/friends") : router.back();
  if (!friend)
    return (
      <Page title="Companion" back={back} home={() => router.dismissTo("/")}>
        <Text>This companion isn’t in the collection.</Text>
        <Button
          label="Back to Companions"
          onPress={() => router.replace("/friends")}
        />
      </Page>
    );
  const available = unlockedCompanions(profile).includes(friend.id);
  const selected = profile.companion === friend.id;
  return (
    <Page
      title="Companion"
      back={back}
      home={() => router.dismissTo("/")}
      contentStyle={{ gap: 16 }}
    >
      <Text variant="title" accessibilityRole="header" style={styles.title}>
        {friend.name}
      </Text>
      <View style={styles.status}>
        {!available && (
          <Image
            source={navigationAssets.lock}
            accessible={false}
            style={{ width: 16, height: 18, resizeMode: "contain" }}
          />
        )}
        <Text style={{ fontWeight: "600" }}>
          {selected ? "With you" : available ? "Available" : "Locked"}
        </Text>
      </View>
      <View
        style={[
          styles.artRegion,
          {
            minHeight: Math.max(
              190,
              height -
                insets.top -
                insets.bottom -
                (available ? 390 : 430),
            ),
          },
        ]}
      >
        <Image
          source={friend.body}
          accessibilityLabel={friend.name}
          style={[
            styles.art,
            { height: Math.max(144, Math.min(270, height * 0.31)) },
          ]}
        />
      </View>
      <Text>{friend.description}</Text>
      {available ? (
        <Button
          label={`Choose ${friend.name}`}
          onPress={() => {
            selectCompanion(friend.id);
            router.dismissTo("/");
          }}
        />
      ) : (
        <Text style={styles.notice}>
          Earn {100 - profile.familiarity} more {100 - profile.familiarity === 1 ? "point" : "points"} to unlock a random companion.
        </Text>
      )}
      <Button
        secondary
        label="Back to Companions"
        onPress={back}
      />
    </Page>
  );
}
const styles = StyleSheet.create({
  title: { fontSize: 28, lineHeight: 35 },
  status: {
    alignSelf: "flex-start",
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#A6B191",
    backgroundColor: colors.sage,
  },
  artRegion: { alignItems: "center", justifyContent: "center" },
  art: { width: 288, maxWidth: "100%", resizeMode: "contain" },
  notice: { color: colors.muted },
});
