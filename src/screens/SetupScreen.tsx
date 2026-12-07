import { useRef, useState, type ComponentRef } from "react";
import { useLocalSearchParams, useRouter } from "expo-router";
import {
  Image,
  Linking,
  Pressable,
  useWindowDimensions,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { DiscoverySymbol } from "../components/DiscoverySymbol";
import { ActivityScene } from "../components/ActivityScene";
import { DurationEditor } from "../components/DurationEditor";
import { ReadingCard } from "../components/ReadingCard";
import { Button, Icon, Page, Text } from "../components/ui";
import { spokenDuration } from "../hooks/useAccessibilityFocus";
import { formatTime } from "../domain/session";
import { readingStore } from "../services/readingStore";
import { useAlong } from "../state/AlongProvider";
import { companionAssets, navigationAssets } from "../theme/assets";
import { colors, shared } from "../theme/theme";

export default function SetupScreen() {
  const { id: routeId, invited } = useLocalSearchParams<{ id: string | string[]; invited?: string }>();
  const { profile, toggleSaved, start, catalogById } = useAlong();
  const activity =
    typeof routeId === "string" && Object.hasOwn(catalogById, routeId)
      ? catalogById[routeId]
      : undefined;
  const router = useRouter();
  const { height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const [duration, setDuration] = useState<number | null>(
    activity?.noTimer ? null : activity?.seconds ?? 120,
  );
  const [readingToken] = useState(() => `setup:${Date.now()}:${Math.random()}`);
  const readingScope = `${readingToken}:${routeId}`;
  const durationOpener = useRef<ComponentRef<typeof Pressable>>(null);
  const [editing, setEditing] = useState(false);
  const [guideOpen, setGuideOpen] = useState(false);
  const [viewportHeight, setViewportHeight] = useState(height - insets.top - insets.bottom - 64);
  const [sections, setSections] = useState({ title: 52, duration: 64, start: 58, guide: 60, reading: 56 });
  const measure = (key: keyof typeof sections, next: number) =>
    setSections(previous => previous[key] === next ? previous : { ...previous, [key]: next });
  // Keep the collapsed guide entry on the first screen; expanded instructions may scroll.
  // 12px top + four 12px gaps + 20px bottom + 2px guide-card border.
  const sceneHeight = Math.max(160, Math.min(500,
    viewportHeight - sections.title - sections.duration - sections.start - sections.guide - (invited === "1" ? 115 : 82) - (activity?.id === "read" ? sections.reading + 12 : 0),
  ));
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
  const title = activity.custom ? activity.title : activity.title.replaceAll(
    "Sleepy",
    companionAssets[profile.companion].name,
  );
  return (
    <Page
      liveScene
      title="Activity setup"
      back={() => (router.canGoBack() ? router.back() : router.dismissTo("/"))}
      home={() => router.dismissTo("/")}
      contentStyle={{ gap: 12 }}
      onViewportLayout={event => setViewportHeight(event.nativeEvent.layout.height)}
    >
      {activity.custom && invited === "1" && <Text variant="small" accessibilityRole="status">Invitation accepted</Text>}
      <View style={shared.row} onLayout={event => measure("title", event.nativeEvent.layout.height)}>
        <Text
          variant="title"
          accessibilityRole="header"
          style={{ flex: 1, fontSize: 28, lineHeight: 35 }}
        >
          {title}
        </Text>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`${saved ? "Unsave" : "Save"} ${title}`}
          accessibilityState={{ selected: saved }}
          aria-pressed={saved}
          onPress={() => toggleSaved(id)}
          style={{
            width: 52,
            height: 52,
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <DiscoverySymbol name="paw-bookmark" selected={saved} size={28} />
        </Pressable>
      </View>
      <Pressable
        accessibilityRole="button"
        onLayout={event => measure("duration", event.nativeEvent.layout.height)}
        ref={durationOpener}
        accessibilityLabel={`Edit time. ${duration === null ? "No timer" : spokenDuration(duration)}`}
        onPress={() => setEditing(true)}
        style={[
          shared.row,
          {
            minHeight: 64,
            paddingHorizontal: 12,
            paddingVertical: 8,
            backgroundColor: colors.card,
            borderWidth: 1,
            borderColor: colors.border,
            borderRadius: 18,
          },
        ]}
      >
        <DiscoverySymbol name="clock" />
        <View style={{ flex: 1 }}>
          <Text variant="small">Duration</Text>
          <Text style={{ fontWeight: "600" }}>
            {duration === null
              ? "No timer"
              : `${Math.floor(duration / 60) ? `${Math.floor(duration / 60)} min ` : ""}${duration % 60 ? `${duration % 60} sec` : ""}`.trim()}
          </Text>
        </View>
        <Text style={{ fontWeight: "600" }}>Edit time</Text>
        <Icon name="chevron" size={18} />
      </Pressable>
      <ActivityScene
        activity={activity}
        height={sceneHeight}
      />
      <View onLayout={event => measure("start", event.nativeEvent.layout.height)}>
      <Button
        label="Start together"
        icon={
          <Image
            source={navigationAssets.start}
            style={{ width: 28, height: 28, resizeMode: "contain" }}
            accessible={false}
          />
        }
        onPress={() => {
          const sessionId = start(id, duration);
          if (id === "read" && sessionId) readingStore.shareWith(readingScope, `session:${sessionId}`);
          router.push("/session");
        }}
      />
      </View>
      {id === "read" && <View onLayout={event => measure("reading", event.nativeEvent.layout.height)}>
        <ReadingCard scope={readingScope} />
      </View>}
      <View style={[shared.card, { padding: 0, overflow: "hidden" }]}>
        <Pressable
          accessibilityRole="button"
          accessibilityState={{ expanded: guideOpen }}
          accessibilityLabel="How to do this activity"
          onLayout={event => measure("guide", event.nativeEvent.layout.height)}
          onPress={() => setGuideOpen((v) => !v)}
          style={[shared.row, { minHeight: 60, padding: 16 }]}
        >
          <DiscoverySymbol name="library" />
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
      <DurationEditor
        visible={editing}
        opener={durationOpener}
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
