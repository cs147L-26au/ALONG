import { useState } from "react";
import { useLocalSearchParams, useRouter } from "expo-router";
import { Linking, Pressable, View } from "react-native";
import { ActivityScene } from "../components/ActivityScene";
import { DurationEditor } from "../components/DurationEditor";
import { ReadingCard } from "../components/ReadingCard";
import { Button, Icon, Page, Text } from "../components/ui";
import { activityById, type ActivityId } from "../data/activities";
import { formatTime } from "../domain/session";
import { useAlong } from "../state/AlongProvider";
import { companionAssets } from "../theme/assets";
import { colors, shared } from "../theme/theme";

export default function SetupScreen() {
  const { id: routeId } = useLocalSearchParams<{ id: string | string[] }>();
  const activity =
    typeof routeId === "string" && Object.hasOwn(activityById, routeId)
      ? activityById[routeId as ActivityId]
      : undefined;
  const router = useRouter();
  const { profile, toggleSaved, start } = useAlong();
  const [duration, setDuration] = useState<number | null>(
    activity?.seconds ?? 120,
  );
  const [editing, setEditing] = useState(false);
  const [guideOpen, setGuideOpen] = useState(false);
  if (!activity)
    return (
      <Page title="Activity" home={() => router.dismissTo("/")}>
        <Text>This activity is not in the library.</Text>
        <Button
          label="Browse activities"
          onPress={() => router.replace("/discover")}
        />
      </Page>
    );
  const { id } = activity;
  const saved = profile.savedIds.includes(id);
  const title = activity.title.replaceAll(
    "Sleepy",
    companionAssets[profile.companion].name,
  );
  return (
    <Page
      title="Activity setup"
      back={() => (router.canGoBack() ? router.back() : router.dismissTo("/"))}
      home={() => router.dismissTo("/")}
    >
      <View style={shared.row}>
        <Text variant="title" accessibilityRole="header" style={{ flex: 1 }}>
          {title}
        </Text>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`${saved ? "Unsave" : "Save"} ${title}`}
          accessibilityState={{ selected: saved }}
          onPress={() => toggleSaved(id)}
          style={{
            width: 52,
            height: 52,
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <Icon name="paw" filled={saved} />
        </Pressable>
      </View>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Duration ${duration === null ? "no timer" : formatTime(duration)}. Edit time`}
        onPress={() => setEditing(true)}
        style={[shared.card, shared.row, { minHeight: 64 }]}
      >
        <Icon name="clock" />
        <Text style={{ flex: 1 }}>
          {duration === null ? "No timer" : `${formatTime(duration)} duration`}
        </Text>
        <Text style={{ fontWeight: "600" }}>Edit time</Text>
        <Icon name="chevron" size={18} />
      </Pressable>
      <ActivityScene activity={activity} />
      <Button
        label="Start together"
        icon={<Icon name="play" color={colors.card} />}
        onPress={() => {
          start(id, duration);
          router.push("/session");
        }}
      />
      <View style={[shared.card, { padding: 0, overflow: "hidden" }]}>
        <Pressable
          accessibilityRole="button"
          accessibilityState={{ expanded: guideOpen }}
          accessibilityLabel="How to do this activity"
          onPress={() => setGuideOpen((v) => !v)}
          style={[shared.row, { minHeight: 60, padding: 16 }]}
        >
          <Icon name="library" />
          <Text style={{ flex: 1, fontWeight: "600" }}>
            How to do this activity
          </Text>
          <View
            style={{ transform: [{ rotate: guideOpen ? "90deg" : "0deg" }] }}
          >
            <Icon name="chevron" size={18} />
          </View>
        </Pressable>
        {guideOpen && (
          <View style={{ padding: 18, paddingTop: 0, gap: 14 }}>
            <Text variant="small">{activity.materials}</Text>
            {activity.steps.map((step, i) => (
              <Text key={i}>
                {i + 1}. {step}
              </Text>
            ))}
            {activity.guide && (
              <Button
                secondary
                label={activity.guide.label}
                onPress={() => {
                  void Linking.openURL(activity.guide!.url);
                }}
              />
            )}
          </View>
        )}
      </View>
      {id === "read" && <ReadingCard />}
      <DurationEditor
        visible={editing}
        value={duration}
        onClose={() => setEditing(false)}
        onSave={(value) => {
          setDuration(value);
          setEditing(false);
        }}
      />
    </Page>
  );
}
