import type { Energy } from "./discovery.ts";

export type TimerDisplay = "remaining" | "elapsed" | "hidden";
export type PromptFrequency = "occasional" | "request";
export type SpeechFrequency = "low" | "medium" | "high";
export type SessionSettings = {
  timerDisplay: TimerDisplay;
  // Kept for saved-session compatibility; all new frequencies are automatic.
  promptFrequency: PromptFrequency;
  speechFrequency: SpeechFrequency;
  showCaptions: boolean;
  muted: boolean;
};

export const DEFAULT_SESSION_SETTINGS: Readonly<SessionSettings> = {
  timerDisplay: "remaining",
  promptFrequency: "occasional",
  speechFrequency: "medium",
  showCaptions: true,
  muted: false,
};
export const PROMPT_GAP_SECONDS = 60;
export const FIRST_PROMPT_SECONDS = 4;
const MEDIUM_GAPS = [15, 18, 22, 16] as const;
const HIGH_GAPS = [8, 10, 12, 9] as const;
const END_MARGIN_SECONDS = 0.25;

function promptGap(frequency: SpeechFrequency, index: number): number {
  if (frequency === "low") return PROMPT_GAP_SECONDS;
  return (frequency === "high" ? HIGH_GAPS : MEDIUM_GAPS)[Math.max(0, index) % 4];
}

function promptDuration(seconds: number | undefined): number {
  return typeof seconds === "number" && Number.isFinite(seconds) && seconds > 0
    ? seconds
    : 2.5;
}

export function normalizeSessionSettings(value: unknown): SessionSettings {
  if (!value || typeof value !== "object" || Array.isArray(value))
    return { ...DEFAULT_SESSION_SETTINGS };
  const saved = value as Record<string, unknown>;
  const legacyQuiet = saved.promptFrequency === "quiet";
  const legacyRequest = saved.promptFrequency === "request";
  return {
    timerDisplay:
      saved.timerDisplay === "elapsed" || saved.timerDisplay === "hidden"
        ? saved.timerDisplay
        : "remaining",
    promptFrequency: "occasional",
    speechFrequency:
      saved.speechFrequency === "low" || saved.speechFrequency === "high"
        ? saved.speechFrequency
        : "medium",
    // Old nonautomatic modes must not unexpectedly start speaking after migration.
    muted:
      legacyQuiet ||
      legacyRequest ||
      (typeof saved.muted === "boolean" ? saved.muted : false),
    showCaptions: legacyQuiet
      ? false
      : typeof saved.showCaptions === "boolean"
        ? saved.showCaptions
        : true,
  };
}

export function parseSessionSettings(raw: string | null): SessionSettings {
  try {
    return normalizeSessionSettings(raw === null ? null : JSON.parse(raw));
  } catch {
    return { ...DEFAULT_SESSION_SETTINGS };
  }
}

export type Session = {
  id: string;
  activityId: string;
  energy: Energy;
  durationSeconds: number | null;
  elapsedSeconds: number;
  runningSince: number | null;
  status: "running" | "paused" | "completed" | "stopped";
  settings?: SessionSettings;
  continuationCount?: number;
  promptIndex?: number;
  nextPromptAt?: number;
  pendingVoicePrompt?: number | null;
  promptExpectedEndAt?: number;
  lastPromptEndAt?: number;
};

const rewards: Record<Energy, number> = { low: 5, medium: 8, high: 10 };

export function createSession(
  id: string,
  activityId: string,
  energy: Energy,
  seconds: number | null,
  now: number,
  settings: Readonly<SessionSettings> = DEFAULT_SESSION_SETTINGS,
): Session {
  return {
    id,
    activityId,
    energy,
    durationSeconds: seconds === null ? null : validateDuration(seconds),
    elapsedSeconds: 0,
    runningSince: now,
    status: "running",
    settings: normalizeSessionSettings(settings),
    promptIndex: -1,
    nextPromptAt: FIRST_PROMPT_SECONDS,
    pendingVoicePrompt: null,
  };
}

function elapsedMilliseconds(session: Session, now: number): number {
  const runningMilliseconds =
    session.runningSince === null ? 0 : Math.max(0, now - session.runningSince);
  // Sum integer milliseconds so several pause/resume cycles cannot miss the deadline.
  const total = Math.round(session.elapsedSeconds * 1000) + runningMilliseconds;
  return session.durationSeconds === null
    ? total
    : Math.min(total, session.durationSeconds * 1000);
}

export function elapsed(session: Session, now: number): number {
  return elapsedMilliseconds(session, now) / 1000;
}

export function remaining(session: Session, now: number): number | null {
  if (session.durationSeconds === null) return null;
  return (
    (session.durationSeconds * 1000 - elapsedMilliseconds(session, now)) / 1000
  );
}

export function pauseSession(session: Session, now: number): Session {
  if (session.status !== "running") return session;
  if (remaining(session, now) === 0) return finishSession(session, now);
  return {
    ...session,
    elapsedSeconds: elapsed(session, now),
    runningSince: null,
    status: "paused",
  };
}

export function resumeSession(session: Session, now: number): Session {
  if (session.status !== "paused") return session;
  return { ...session, runningSince: now, status: "running" };
}

export function sessionSettings(session: Session): SessionSettings {
  // Also support sessions that were already open when Fast Refresh ran.
  return normalizeSessionSettings(session.settings);
}

export function updateSessionSettings(
  session: Session,
  patch: Partial<SessionSettings>,
  now: number,
): Session {
  if (session.status !== "running" && session.status !== "paused")
    return session;
  const previous = sessionSettings(session);
  const next = normalizeSessionSettings({ ...previous, ...patch });
  if (
    Object.keys(next).every(
      (key) =>
        next[key as keyof SessionSettings] ===
        previous[key as keyof SessionSettings],
    )
  )
    return session;
  const changedFrequency = next.speechFrequency !== previous.speechFrequency;
  const index = session.promptIndex ?? -1;
  return {
    ...session,
    settings: next,
    ...(changedFrequency && session.pendingVoicePrompt == null && index >= 0
      ? {
          nextPromptAt:
            (session.lastPromptEndAt ?? elapsed(session, now)) +
            promptGap(next.speechFrequency, index),
        }
      : {}),
  };
}

export function addSessionMinute(session: Session, now: number): Session {
  if (
    (session.status !== "running" && session.status !== "paused") ||
    session.durationSeconds === null
  )
    return session;
  if (remaining(session, now) === 0) return finishSession(session, now);
  if (session.durationSeconds + 60 > 3600) return session;
  return { ...session, durationSeconds: session.durationSeconds + 60 };
}

// Continue the same completed session so profile credit remains idempotent.
export function continueSession(session: Session, now: number): Session {
  if (session.status !== "completed") return session;
  if (session.durationSeconds !== null && session.durationSeconds + 60 > 3600)
    return session;
  return {
    ...session,
    durationSeconds:
      session.durationSeconds === null ? null : session.durationSeconds + 60,
    runningSince: now,
    status: "running",
    continuationCount: (session.continuationCount ?? 0) + 1,
  };
}

export type PromptAdvanceOptions = {
  cueDurationSeconds?: number;
  waitForVoice?: boolean;
};

export function advanceSessionPrompt(
  session: Session,
  promptCount: number,
  now: number,
  options: PromptAdvanceOptions | boolean = {},
): Session {
  if (session.status !== "running") return session;
  if (remaining(session, now) === 0) return finishSession(session, now);
  // Old manual-request callers cannot bypass the automatic schedule.
  if (options === true) return session;
  const configuration = typeof options === "object" ? options : {};
  if (session.pendingVoicePrompt != null) return session;
  const current = session.promptIndex ?? -1;
  if (current + 1 >= promptCount) return session;
  const activeSeconds = elapsed(session, now);
  const nextAt =
    current < 0
      ? Math.max(FIRST_PROMPT_SECONDS, session.nextPromptAt ?? FIRST_PROMPT_SECONDS)
      : session.nextPromptAt ?? activeSeconds;
  if (activeSeconds < nextAt) return session;
  const duration = promptDuration(configuration.cueDurationSeconds);
  const timeLeft = remaining(session, now);
  if (timeLeft !== null && duration + END_MARGIN_SECONDS > timeLeft)
    return session;
  const index = current + 1;
  const settings = sessionSettings(session);
  const waitsForVoice = configuration.waitForVoice === true && !settings.muted;
  const expectedEnd = activeSeconds + duration;
  return {
    ...session,
    promptIndex: index,
    pendingVoicePrompt: waitsForVoice ? index : null,
    promptExpectedEndAt: expectedEnd,
    lastPromptEndAt: waitsForVoice ? session.lastPromptEndAt : expectedEnd,
    nextPromptAt: waitsForVoice
      ? Infinity
      : expectedEnd + promptGap(settings.speechFrequency, index),
  };
}

export function settleSessionPrompt(
  session: Session,
  sessionId: string,
  promptIndex: number,
  now: number,
  outcome: "finished" | "fallback" = "finished",
): Session {
  if (
    session.id !== sessionId ||
    (session.status !== "running" && session.status !== "paused") ||
    session.pendingVoicePrompt !== promptIndex ||
    session.promptIndex !== promptIndex
  )
    return session;
  const activeSeconds = elapsed(session, now);
  const endedAt =
    outcome === "finished"
      ? activeSeconds
      : Math.max(activeSeconds, session.promptExpectedEndAt ?? activeSeconds);
  return {
    ...session,
    pendingVoicePrompt: null,
    lastPromptEndAt: endedAt,
    nextPromptAt:
      endedAt + promptGap(sessionSettings(session).speechFrequency, promptIndex),
  };
}

export function resumeSessionPromptVoice(
  session: Session,
  sessionId: string,
  promptIndex: number,
  now: number,
  cueDurationSeconds?: number,
): Session {
  if (
    session.id !== sessionId ||
    session.status !== "running" ||
    session.promptIndex !== promptIndex ||
    promptIndex < 0 ||
    session.pendingVoicePrompt != null ||
    sessionSettings(session).muted
  )
    return session;
  const duration = promptDuration(cueDurationSeconds);
  const timeLeft = remaining(session, now);
  if (timeLeft !== null && duration + END_MARGIN_SECONDS > timeLeft)
    return session;
  return {
    ...session,
    pendingVoicePrompt: promptIndex,
    promptExpectedEndAt: elapsed(session, now) + duration,
    nextPromptAt: Infinity,
  };
}

export function finishSession(session: Session, now: number): Session {
  return endSession(session, now, session.durationSeconds === null);
}

export function stopSession(session: Session, now: number): Session {
  return endSession(session, now, false);
}

function endSession(
  session: Session,
  now: number,
  completeUntimed: boolean,
): Session {
  if (session.status === "completed" || session.status === "stopped")
    return session;

  const elapsedSeconds = elapsed(session, now);
  const completed =
    session.durationSeconds === null
      ? completeUntimed
      : elapsedSeconds >= session.durationSeconds;
  return {
    ...session,
    elapsedSeconds,
    runningSince: null,
    status: completed ? "completed" : "stopped",
    ...(session.pendingVoicePrompt != null
      ? {
          pendingVoicePrompt: null,
          lastPromptEndAt: elapsedSeconds,
          nextPromptAt:
            elapsedSeconds +
            promptGap(sessionSettings(session).speechFrequency, session.promptIndex ?? 0),
        }
      : {}),
  };
}

export function rewardForSession(session: Session): number {
  return session.status === "completed" ? rewards[session.energy] : 0;
}

export function validateDuration(seconds: number): number {
  if (!Number.isInteger(seconds) || seconds < 15 || seconds > 3600) {
    throw new RangeError(
      "Duration must be a whole number from 15 to 3600 seconds.",
    );
  }
  return seconds;
}

export function formatTime(seconds: number): string {
  const rounded = Math.max(0, Math.ceil(seconds));
  const minutes = Math.floor(rounded / 60);
  return `${minutes}:${String(rounded % 60).padStart(2, "0")}`;
}
