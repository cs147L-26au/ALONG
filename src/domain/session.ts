import type { CompanionId } from "./companions.ts";
import type { Energy } from "./discovery.ts";

export type TimerDisplay = "remaining" | "elapsed" | "hidden";
export type PromptFrequency = "occasional" | "request";
export type SessionSettings = {
  timerDisplay: TimerDisplay;
  promptFrequency: PromptFrequency;
  showCaptions: boolean;
  muted: boolean;
};

export const DEFAULT_SESSION_SETTINGS: Readonly<SessionSettings> = {
  timerDisplay: "remaining",
  promptFrequency: "occasional",
  showCaptions: true,
  muted: false,
};
export const PROMPT_GAP_SECONDS = 60;

export function normalizeSessionSettings(value: unknown): SessionSettings {
  if (!value || typeof value !== "object" || Array.isArray(value))
    return { ...DEFAULT_SESSION_SETTINGS };
  const saved = value as Record<string, unknown>;
  const legacyQuiet = saved.promptFrequency === "quiet";
  return {
    timerDisplay:
      saved.timerDisplay === "elapsed" || saved.timerDisplay === "hidden"
        ? saved.timerDisplay
        : "remaining",
    promptFrequency:
      saved.promptFrequency === "request" ? "request" : "occasional",
    // Retain the old silent experience while removing Quiet as a prompt mode.
    muted:
      legacyQuiet || (typeof saved.muted === "boolean" ? saved.muted : false),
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
  companionId?: CompanionId;
  energy: Energy;
  durationSeconds: number | null;
  elapsedSeconds: number;
  runningSince: number | null;
  status: "running" | "paused" | "completed" | "stopped";
  settings?: SessionSettings;
  continuationCount?: number;
  promptIndex?: number;
  nextPromptAt?: number;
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
    nextPromptAt: 0,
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
  const changedMode = next.promptFrequency !== previous.promptFrequency;
  return {
    ...session,
    settings: next,
    ...(changedMode
      ? {
          nextPromptAt:
            elapsed(session, now) +
            ((session.promptIndex ?? -1) < 0 ? 0 : PROMPT_GAP_SECONDS),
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

export function advanceSessionPrompt(
  session: Session,
  promptCount: number,
  now: number,
  requested = false,
): Session {
  if (session.status !== "running") return session;
  if (remaining(session, now) === 0) return finishSession(session, now);
  const mode = sessionSettings(session).promptFrequency;
  if (requested ? mode !== "request" : mode !== "occasional") return session;
  const current = session.promptIndex ?? -1;
  if (current + 1 >= promptCount) return session;
  const activeSeconds = elapsed(session, now);
  // A session already open during Fast Refresh may retain the removed voice
  // scheduler's Infinity deadline. Never let that stale field block prompts.
  const nextAt = Number.isFinite(session.nextPromptAt) ? session.nextPromptAt! : 0;
  if (!requested && activeSeconds < nextAt) return session;
  return {
    ...session,
    promptIndex: current + 1,
    nextPromptAt: activeSeconds + PROMPT_GAP_SECONDS,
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
