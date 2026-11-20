import { useRouter } from "expo-router";
import { Image, View } from "react-native";
import { Button, Icon, Page, Text } from "../components/ui";
import { activityById, type ActivityId } from "../data/activities";
import { rewardForSession } from "../domain/session";
import { useAlong } from "../state/AlongProvider";
import { companionAssets, companionActivityAssets } from "../theme/assets";
import { colors, shared } from "../theme/theme";

export default function ResultScreen() {
  const router = useRouter();
  const { session, profile, beginDiscovery } = useAlong();
  if (!session)
    return (
      <Page title="Your activities" home={() => router.dismissTo("/")}>
        <Button label="Back to home" onPress={() => router.dismissTo("/")} />
      </Page>
    );
  const activity = activityById[session.activityId as ActivityId];
  const completed = session.status === "completed";
  return (
    <Page
      title={completed ? "Activity complete" : "Activity ended"}
      home={() => router.dismissTo("/")}
    >
      <Text variant="title" accessibilityRole="header">
        {activity.title.replaceAll(
          "Sleepy",
          companionAssets[profile.companion].name,
        )}
      </Text>
      <Image
        source={companionActivityAssets[profile.companion][activity.id]}
        style={{ width: "100%", height: 260, resizeMode: "contain" }}
      />
      <Text variant="heading">
        {completed
          ? "Thank you for spending this moment together."
          : "You can come back whenever you’re ready."}
      </Text>
      <View style={[shared.card, { backgroundColor: colors.sage, gap: 6 }]}>
        <View style={shared.row}>
          <Icon name="paw" filled={completed} />
          <Text style={{ fontWeight: "600" }}>
            {completed
              ? `+${rewardForSession(session)} familiarity`
              : "No points added"}
          </Text>
        </View>
        <Text variant="small">Total familiarity: {profile.familiarity}</Text>
      </View>
      <Button label="Back to home" onPress={() => router.dismissTo("/")} />
      <Button
        secondary
        label="Choose another activity"
        onPress={() => {
          beginDiscovery();
          router.dismissTo("/discover");
        }}
      />
    </Page>
  );
}
