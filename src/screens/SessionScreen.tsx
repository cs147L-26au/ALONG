import { useEffect, useRef, useState } from "react";
import { useRouter } from "expo-router";
import { usePreventRemove } from "expo-router/react-navigation";
import { Modal, StyleSheet, View } from "react-native";
import { ActivityScene } from "../components/ActivityScene";
import { Button, Icon, Page, Text } from "../components/ui";
import { activityById, type ActivityId } from "../data/activities";
import { elapsed, formatTime, remaining } from "../domain/session";
import { useAlong } from "../state/AlongProvider";
import { companionAssets } from "../theme/assets";
import { colors, shared } from "../theme/theme";

type Confirmation =
  | { kind: "finish"; wasRunning: boolean }
  | { kind: "leave"; wasRunning: boolean; repeat: () => void };

export default function SessionScreen() {
  const router = useRouter();
  const { session, profile, finish, stop, pause, resume, settleTimer } =
    useAlong();
  const [now, setNow] = useState(Date.now());
  const [confirmation, setConfirmation] = useState<Confirmation | null>(null);
  const departure = useRef<(() => void) | null>(null);
  const handledSession = useRef<string | null>(null);
  const active = session?.status === "running" || session?.status === "paused";
  const askToFinish = () => {
    if (!session || !active || confirmation) return;
    if (session.durationSeconds === null) {
      finish();
      return;
    }
    const { paused, wasRunning } = pause();
    if (paused) setConfirmation({ kind: "finish", wasRunning });
  };
  const disablePrevention = usePreventRemove(active, ({ repeat }) => {
    if (confirmation) return;
    const { paused, wasRunning } = pause();
    if (paused) {
      setConfirmation({ kind: "leave", wasRunning, repeat });
    } else {
      departure.current = repeat;
    }
  });
  useEffect(() => {
    if (!active) return;
    const interval = setInterval(() => setNow(Date.now()), 250);
    return () => clearInterval(interval);
  }, [active]);
  useEffect(() => {
    if (session?.status === "running" && remaining(session, now) === 0)
      settleTimer();
  }, [session, now, settleTimer]);
  useEffect(() => {
    if (!session || active || handledSession.current === session.id) return;
    handledSession.current = session.id;
    const repeat = departure.current;
    departure.current = null;
    if (repeat) {
      repeat();
    } else {
      disablePrevention();
      router.replace("/result");
    }
  }, [session, active, disablePrevention, router]);
  if (!session)
    return (
      <Page title="Activity" home={() => router.dismissTo("/")}>
        <Text>Choose an activity to begin.</Text>
        <Button
          label="Choose activities"
          onPress={() => router.replace("/discover")}
        />
      </Page>
    );
  const activity = activityById[session.activityId as ActivityId];
  const left = remaining(session, now);
  const leaving = confirmation?.kind === "leave";
  const cancel = () => {
    if (confirmation?.wasRunning) resume();
    setConfirmation(null);
  };
  return (
    <Page
      title={activity.title.replaceAll(
        "Sleepy",
        companionAssets[profile.companion].name,
      )}
      back={() => (router.canGoBack() ? router.back() : router.dismissTo("/"))}
      home={() => router.dismissTo("/")}
    >
      <View style={[shared.card, { gap: 10 }]}>
        <View style={[shared.row, { justifyContent: "center" }]}>
          <Text variant="small">
            {session.status === "paused"
              ? "Paused"
              : left === null
                ? "Time together"
                : "Time remaining"}
          </Text>
          <Text style={styles.timer}>
            {formatTime(left ?? elapsed(session, now))}
          </Text>
        </View>
        {left !== null && (
          <View
            accessibilityRole="progressbar"
            accessibilityLabel="Time remaining"
            accessibilityValue={{
              min: 0,
              max: session.durationSeconds!,
              now: Math.ceil(left),
            }}
            style={styles.track}
          >
            <View
              style={[
                styles.fill,
                {
                  width: `${Math.max(0, Math.min(100, (left / session.durationSeconds!) * 100))}%`,
                },
              ]}
            />
          </View>
        )}
      </View>
      <ActivityScene activity={activity} />
      <Text style={{ textAlign: "center" }}>
        {activity.ready.replaceAll(
          "Sleepy",
          companionAssets[profile.companion].name,
        )}
      </Text>
      <View style={shared.row}>
        <Button
          secondary
          label={session.status === "paused" ? "Resume" : "Pause"}
          icon={<Icon name={session.status === "paused" ? "play" : "pause"} />}
          onPress={session.status === "paused" ? resume : pause}
          style={{ flex: 1 }}
        />
        <Button
          label="Finish"
          icon={<Icon name="check" color={colors.card} />}
          onPress={askToFinish}
          style={{ flex: 1 }}
        />
      </View>
      <Modal
        visible={active && confirmation !== null}
        transparent
        animationType="fade"
        onRequestClose={cancel}
      >
        <View style={styles.overlay}>
          <View accessibilityViewIsModal style={[shared.card, styles.dialog]}>
            <Text variant="heading" accessibilityRole="header">
              {leaving
                ? "Leave this activity?"
                : "Finish before the timer ends?"}
            </Text>
            <Text>
              {leaving
                ? "Leaving now won’t add familiarity points."
                : "Finishing now won’t add familiarity points."}
            </Text>
            <Button label="Keep going" onPress={cancel} />
            <Button
              secondary
              label={leaving ? "Leave activity" : "Finish now"}
              onPress={() => {
                setConfirmation(null);
                if (confirmation?.kind === "leave") {
                  departure.current = confirmation.repeat;
                  stop();
                } else {
                  finish();
                }
              }}
            />
          </View>
        </View>
      </Modal>
    </Page>
  );
}
const styles = StyleSheet.create({
  timer: {
    fontFamily: "Lora",
    fontSize: 34,
    lineHeight: 42,
    fontVariant: ["tabular-nums"],
  },
  track: {
    height: 6,
    borderRadius: 3,
    overflow: "hidden",
    backgroundColor: colors.border,
  },
  fill: { height: 6, borderRadius: 3, backgroundColor: colors.primary },
  overlay: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#18211470",
    padding: 24,
  },
  dialog: { width: "100%", maxWidth: 440, gap: 18 },
});
