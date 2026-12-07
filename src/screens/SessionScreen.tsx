import { useEffect, useRef, useState, type ComponentRef } from "react";
import { useRouter } from "expo-router";
import { usePreventRemove } from "expo-router/react-navigation";
import {
  Image,
  Modal,
  Platform,
  Pressable,
  StyleSheet,
  useWindowDimensions,
  View,
  type HostInstance,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { ActivityScene } from "../components/ActivityScene";
import { ActivitySettings } from "../components/ActivitySettings";
import { ReadingCard } from "../components/ReadingCard";
import { SessionPromptButton } from "../components/SessionCaptions";
import { Button, Page, Text } from "../components/ui";
import { promptsForActivity } from "../data/companionPrompts";
import {
  elapsed,
  formatTime,
  remaining,
  sessionSettings,
} from "../domain/session";
import { announceAccessibility, spokenDuration, useAccessibilityFocus } from "../hooks/useAccessibilityFocus";
import { useCompanionVoice } from "../hooks/useCompanionVoice";
import { useAlong } from "../state/AlongProvider";
import { companionAssets, navigationAssets } from "../theme/assets";
import { colors, shared } from "../theme/theme";

type Confirmation =
  | { kind: "finish"; wasRunning: boolean }
  | { kind: "leave"; wasRunning: boolean };

export default function SessionScreen() {
  const router = useRouter();
  const { height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const {
    session,
    profile,
    catalogById,
    finish,
    stop,
    pause,
    resume,
    settleTimer,
    configureSession,
    addMinute,
    advancePrompt,
    voiceLedger,
  } = useAlong();
  const companionId = session?.companionId ?? profile.companion;
  const voice = useCompanionVoice(session, companionId, voiceLedger);
  const [now, setNow] = useState(Date.now());
  const [confirmation, setConfirmation] = useState<Confirmation | null>(null);
  const [settingsNotice, setSettingsNotice] = useState("");
  const finishOpener = useRef<ComponentRef<typeof Pressable>>(null);
  const timerFocus = useRef<HostInstance | null>(null);
  const confirmationFocus = useAccessibilityFocus(confirmation !== null, finishOpener, timerFocus);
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
  const disablePrevention = usePreventRemove(active, () => {
    if (confirmation) return;
    const { paused, wasRunning } = pause();
    if (paused) {
      setConfirmation({ kind: "leave", wasRunning });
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
    if (session?.status === "running") advancePrompt();
  }, [session, now, advancePrompt]);
  useEffect(() => setSettingsNotice(""), [session?.id]);
  useEffect(() => {
    if (!session || active || handledSession.current === session.id) return;
    handledSession.current = session.id;
    disablePrevention();
    router.replace("/result");
  }, [session, active, disablePrevention, router]);
  const spokenCue = useRef<string | null>(null);
  const settingsForSpeech = session ? sessionSettings(session) : null;
  const cueIndex = session?.promptIndex ?? -1;
  const cueText = session && settingsForSpeech?.showCaptions && cueIndex >= 0
    ? promptsForActivity(session.activityId)[cueIndex]
    : undefined;
  useEffect(() => {
    if (!session?.id) { spokenCue.current = null; return; }
    const key = `${session.id}:${cueIndex}`;
    if (!active || !cueText || !settingsForSpeech?.muted || spokenCue.current === key) return;
    if (confirmation) return;
    spokenCue.current = key;
    announceAccessibility(`${companionAssets[companionId].name} says: ${cueText}`);
  }, [session?.id, active, cueIndex, cueText, settingsForSpeech?.muted, companionId, confirmation]);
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
  const activity = catalogById[session.activityId];
  const left = remaining(session, now);
  const settings = sessionSettings(session);
  const paused = session.status === "paused";
  const companion = companionAssets[companionId];
  const prompts = promptsForActivity(activity.id);
  const promptIndex = session.promptIndex ?? -1;
  const caption = settings.showCaptions ? prompts[promptIndex] : undefined;
  const showTimer = left !== null && settings.timerDisplay !== "hidden";
  const timerValue =
    settings.timerDisplay === "elapsed"
      ? Math.floor(elapsed(session, now))
      : (left ?? 0);
  const timerLabel =
    settings.timerDisplay === "elapsed" ? "Time elapsed" : "Time remaining";
  const timerReadout = (
    <View
      accessibilityElementsHidden={Platform.OS !== "web"}
      importantForAccessibility={Platform.OS === "web" ? "auto" : "no-hide-descendants"}
      style={[shared.row, { justifyContent: "center" }]}
    >
      <Text variant="small">{timerLabel}</Text>
      <Text style={styles.timer}>{formatTime(timerValue)}</Text>
    </View>
  );
  const cancel = () => {
    if (confirmation?.wasRunning) resume();
    setConfirmation(null);
  };
  return (
    <Page
      liveScene
      title={activity.custom ? activity.title : activity.title.replaceAll(
        "Sleepy",
        companionAssets[companionId].name,
      )}
      back={() => (router.canGoBack() ? router.back() : router.dismissTo("/"))}
      home={() => router.dismissTo("/")}
    >
      <View style={[shared.card, { gap: 10 }]}>
        {showTimer ? (
          <>
            {Platform.OS === "web" ? timerReadout : (
              <Pressable
                ref={node => { timerFocus.current = node; }}
                accessibilityRole="button"
                accessibilityLabel={timerLabel}
                accessibilityHint="Reads the current time"
                onPress={() => {
                  const currentTime = Date.now();
                  const seconds = settings.timerDisplay === "elapsed"
                    ? Math.floor(elapsed(session, currentTime))
                    : Math.ceil(remaining(session, currentTime) ?? 0);
                  announceAccessibility(timerLabel + ": " + spokenDuration(Math.max(0, seconds)));
                }}
              >
                {timerReadout}
              </Pressable>
            )}
            {left !== null && (
              <View
                accessibilityElementsHidden={Platform.OS !== "web"}
                importantForAccessibility={Platform.OS === "web" ? "auto" : "no-hide-descendants"}
                accessibilityRole="progressbar"
                accessibilityLabel={timerLabel}
                aria-valuemin={0}
                aria-valuemax={session.durationSeconds!}
                aria-valuenow={Math.ceil(timerValue)}
                accessibilityValue={{
                  min: 0,
                  max: session.durationSeconds!,
                  now: Math.ceil(timerValue),
                }}
                style={styles.track}
              >
                <View
                  style={[
                    styles.fill,
                    {
                      width: `${Math.max(0, Math.min(100, (timerValue / session.durationSeconds!) * 100))}%`,
                    },
                  ]}
                />
              </View>
            )}
          </>
        ) : (
          <Text ref={node => { timerFocus.current = node; }} accessible variant="small" style={{ textAlign: "center" }}>
            {left === null ? "No timer" : "Timer hidden"}
          </Text>
        )}
      </View>
      <ActivityScene
        companionId={companionId}
        activity={activity}
        height={Math.max(
          278,
          Math.min(500, height - insets.top - insets.bottom - 395),
        )}
        caption={caption ? { companion: companion.name, text: caption } : undefined}
        overlay={settings.promptFrequency === "request" && (
          <SessionPromptButton
            hasMore={promptIndex + 1 < prompts.length}
            paused={!active || paused}
            onRequest={() => advancePrompt(true)}
          />
        )}
      />
      <View
        testID="companion-voice"
        {...(Platform.OS === "web"
          ? { dataSet: { playbackState: voice.state } }
          : {})}
        style={[styles.controls, paused && styles.pausedControls]}
      >
        {paused && (
          <Text
            accessibilityRole="text"
            accessibilityLiveRegion="polite"
            aria-live="polite"
            style={styles.pausedLabel}
          >
            Activity paused
          </Text>
        )}
        <View style={styles.actions}>
          {[
            {
              key: "pause",
              label: paused ? "Resume" : "Pause",
              image: paused ? navigationAssets.resume : navigationAssets.pause,
              selected: undefined,
              action: paused ? resume : pause,
            },
            {
              key: "mute",
              label: settings.muted ? "Unmute" : "Mute",
              image: settings.muted
                ? navigationAssets.soundOff
                : navigationAssets.soundOn,
              selected: settings.muted,
              action: () => configureSession({ muted: !settings.muted }),
            },
            {
              key: "captions",
              label: "Captions",
              accessibilityLabel: settings.showCaptions
                ? "Captions On"
                : "Captions Off",
              image: settings.showCaptions
                ? navigationAssets.captionsOn
                : navigationAssets.captionsOff,
              selected: settings.showCaptions,
              action: () =>
                configureSession({ showCaptions: !settings.showCaptions }),
            },
            {
              key: "finish",
              label: "Finish",
              image: navigationAssets.stop,
              selected: undefined,
              action: askToFinish,
            },
          ].map((control) => (
            <Pressable
              key={control.key}
              ref={control.key === "finish" ? finishOpener : undefined}
              accessibilityRole="button"
              accessibilityLabel={control.accessibilityLabel ?? control.label}
              accessibilityState={
                control.selected === undefined
                  ? undefined
                  : { selected: control.selected }
              }
              aria-pressed={control.selected}
              onPress={control.action}
              style={({ pressed }) => [
                styles.control,
                control.key === "pause" && styles.pauseControl,
                control.key === "captions" && styles.captionControl,
                control.key === "finish" && styles.finishControl,
                pressed && { opacity: 0.75 },
              ]}
            >
              <Image
                source={control.image}
                style={styles.controlImage}
                accessible={false}
              />
              <View style={styles.controlCopy}>
                <Text
                  numberOfLines={control.key === "captions" ? 1 : undefined}
                  style={styles.controlLabel}
                >
                  {control.label}
                </Text>
              </View>
            </Pressable>
          ))}
        </View>
      </View>
      {activity.id === "read" && <ReadingCard scope={`session:${session.id}`} label="Open the reading" enabled={active} />}
      {voice.error && (
        <View style={{ gap: 8 }}>
          <Text variant="small" accessibilityRole="alert">
            {voice.error}
          </Text>
          <Button
            secondary
            label="Retry voice"
            disabled={!active || paused || settings.muted}
            onPress={voice.retry}
          />
        </View>
      )}
      <ActivitySettings
        key={session.id}
        activity={activity}
        settings={settings}
        timed={left !== null}
        notice={settingsNotice}
        onChange={configureSession}
        onAddMinute={() => {
          if (
            session.durationSeconds !== null &&
            session.durationSeconds + 60 > 3600
          ) {
            setSettingsNotice(
              "This session has reached its one-hour limit. Finish and choose No timer for an open-ended activity.",
            );
          } else {
            setSettingsNotice("");
            addMinute();
          }
        }}
      />
      <Modal
        visible={active && confirmation !== null}
        transparent
        animationType="fade"
        onRequestClose={cancel}
        onShow={confirmationFocus.afterLayout}
        onDismiss={confirmationFocus.onDismiss}
      >
        <View style={styles.overlay}>
          <View accessibilityViewIsModal onAccessibilityEscape={cancel} style={[shared.card, styles.dialog]}>
            <Text ref={node => { confirmationFocus.heading.current = node; }} accessible variant="heading" accessibilityRole="header">
              {left === null
                ? "Leave this activity?"
                : "Leave this activity early?"}
            </Text>
            <Text>
              {left === null
                ? ""
                : settings.timerDisplay === "hidden"
                  ? "Your timer hasn’t ended yet. "
                  : `The timer has ${formatTime(left)} left. `}
              Leaving now adds 0 points.
              {(session.continuationCount ?? 0) > 0
                ? " Points already earned are kept."
                : ""}
            </Text>
            <Button label="Back to activity" onPress={cancel} />
            <Button
              secondary
              label={left === null ? "Leave activity" : "Leave early"}
              onPress={() => {
                setConfirmation(null);
                stop();
              }}
            />
          </View>
        </View>
      </Modal>
    </Page>
  );
}
const styles = StyleSheet.create({
  controls: { gap: 5, padding: 6, borderRadius: 21 },
  pausedControls: { backgroundColor: colors.primary },
  pausedLabel: {
    paddingTop: 3,
    color: colors.card,
    textAlign: "center",
    fontSize: 18,
    lineHeight: 22,
    fontWeight: "700",
  },
  actions: { flexDirection: "row", gap: 5, alignItems: "stretch" },
  control: {
    flex: 1,
    minWidth: 0,
    minHeight: 78,
    gap: 2,
    paddingVertical: 6,
    paddingHorizontal: 2,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: "#A69B83",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.card,
  },
  pauseControl: { backgroundColor: colors.sage, borderColor: "#A6B191" },
  captionControl: { flex: 1.35 },
  finishControl: { marginLeft: 6 },
  controlImage: { width: 25, height: 25, resizeMode: "contain" },
  controlCopy: { minHeight: 40, alignItems: "center" },
  controlLabel: {
    fontSize: 14,
    lineHeight: 20,
    fontWeight: "600",
    textAlign: "center",
  },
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
