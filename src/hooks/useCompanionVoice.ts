import { createAudioPlayer, setAudioModeAsync } from "expo-audio";
import { useEffect, useRef, useState } from "react";
import { AppState } from "react-native";
import { voiceSource } from "../data/voiceAssets";
import { voiceDuration } from "../data/voiceCatalog";
import { remaining, sessionSettings, type Session } from "../domain/session";
import {
  CompanionVoiceController,
  type VoiceLedger,
  type VoiceOutput,
  type VoiceReport,
  type VoiceSnapshot,
} from "../services/companionVoice";
import { useAlong } from "../state/AlongProvider";
import type { CompanionId } from "../theme/assets";
import { VoiceStartGate } from "../services/voiceStartGate";

let audioMode: Promise<void> | null = null;
function configureVoiceAudio() {
  if (!audioMode)
    audioMode = setAudioModeAsync({
      playsInSilentMode: true,
      allowsRecording: false,
      shouldPlayInBackground: false,
      interruptionMode: "mixWithOthers",
      shouldRouteThroughEarpiece: false,
    }).catch((error) => {
      audioMode = null;
      throw error;
    });
  return audioMode;
}
const output: VoiceOutput = {
  create(source, notify, options) {
    const player = createAudioPlayer(source, {
      updateInterval: 100,
      keepAudioSessionActive: false,
      allowsExternalPlayback: false,
    });
    const gate = new VoiceStartGate({
      isLoaded: () => player.isLoaded,
      play: () => player.play(),
      pause: () => player.pause(),
      remove: () => player.remove(),
    }, notify, options?.canStart);
    const subscription = player.addListener("playbackStatusUpdate", (status) => {
      notify({
        playing: status.playing && status.isLoaded,
        finished: status.didJustFinish,
        error: status.error,
        loaded: status.isLoaded,
        buffering: status.isBuffering,
        currentTime: status.currentTime,
        duration: status.duration,
      });
      // Native sources may still be downloading when the cue is selected.
      // Recheck remaining activity time only when the first play can start.
      if (status.isLoaded && !status.didJustFinish && !status.error) gate.loaded();
    });
    return {
      play: () => gate.play(),
      pause: () => gate.pause(),
      remove: () => {
        subscription.remove();
        gate.remove();
      },
    };
  },
};

export function useCompanionVoice(
  session: Session | null,
  companion: CompanionId,
  ledger: VoiceLedger,
) {
  const { completionSound, acknowledgePrompt } = useAlong();
  const [report, setReport] = useState<VoiceReport>({
    state: "idle",
    error: null,
    cueKey: null,
  });
  const controller = useRef<CompanionVoiceController | null>(null);
  const blocked = useRef(
    AppState.currentState === "background" ||
      AppState.currentState === "inactive",
  );
  const settings = session ? sessionSettings(session) : null;
  const index = session?.promptIndex ?? -1;
  const latestSession = useRef(session);
  latestSession.current = session;
  const current = useRef<VoiceSnapshot | null>(null);
  current.current = {
    sessionId: session?.id ?? null,
    cueKey:
      session && index >= 0
        ? `${session.id}:${companion}:${session.activityId}:${index}`
        : null,
    source: session
      ? voiceSource(companion, session.activityId, index)
      : undefined,
    active: session?.status === "running" || session?.status === "paused",
    running: session?.status === "running",
    muted: settings?.muted ?? true,
    blocked: blocked.current,
    canStart: () => {
      const latest = latestSession.current;
      if (!latest || latest.id !== session?.id || latest.promptIndex !== index) return false;
      const left = remaining(latest, Date.now());
      return left === null || (voiceDuration(companion, latest.activityId, index) ?? 2.5) + 0.25 <= left;
    },
  };
  const apply = useRef<() => void>(() => {});
  useEffect(() => {
    const manager = new CompanionVoiceController(output, ledger, next => {
      setReport(next);
      const latest = latestSession.current;
      if (!latest || !next.cueKey || next.cueKey !== current.current?.cueKey) return;
      const outcome = next.state === "waiting" || next.state === "playing"
        ? "started"
        : next.state === "finished" ? "finished"
        : ["skipped", "error", "idle"].includes(next.state) ? "fallback" : null;
      if (outcome) acknowledgePrompt(latest.id, latest.promptIndex ?? -1, outcome);
    });
    controller.current = manager;
    const detachSound = completionSound.attach({
      stopSpeech: () => {
        if (current.current)
          manager.update({ ...current.current, active: false, running: false });
      },
      prepare: configureVoiceAudio,
      create: (onEnded) =>
        output.create(require("../../assets/sounds/completion-chime.wav"), (event) => {
          if (event.finished || event.error) onEnded();
        }),
    });
    const update = () => {
      if (!current.current) return;
      // Foregrounding does not resume a session. Provider pauses it in the background.
      if (
        AppState.currentState === "active" &&
        current.current.active &&
        !current.current.running
      )
        blocked.current = false;
      manager.update({ ...current.current, blocked: blocked.current });
    };
    apply.current = update;
    const subscription = AppState.addEventListener("change", (state) => {
      if (state !== "active") blocked.current = true;
      update();
    });
    update();
    void configureVoiceAudio()
      .then(() => manager.setReady(true))
      .catch(() => manager.setupFailed());
    return () => {
      subscription.remove();
      detachSound();
      manager.dispose();
      controller.current = null;
      apply.current = () => {};
    };
  }, [ledger, completionSound, acknowledgePrompt]);
  useEffect(() => apply.current(), [session, companion]);
  const retry = () => {
    const manager = controller.current;
    if (!manager) return;
    void configureVoiceAudio()
      .then(() => {
        manager.setReady(true);
        manager.retry();
      })
      .catch(() => manager.setupFailed());
  };
  return { ...report, retry };
}
