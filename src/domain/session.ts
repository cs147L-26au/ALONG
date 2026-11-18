import type { Energy } from "./discovery.ts";

export type Session = {
  id: string;
  activityId: string;
  energy: Energy;
  durationSeconds: number | null;
  elapsedSeconds: number;
  runningSince: number | null;
  status: "running" | "paused" | "completed" | "stopped";
};

const rewards: Record<Energy, number> = { low: 5, medium: 8, high: 10 };

export function createSession(
  id: string,
  activityId: string,
  energy: Energy,
  seconds: number | null,
  now: number,
): Session {
  return {
    id,
    activityId,
    energy,
    durationSeconds: seconds === null ? null : validateDuration(seconds),
    elapsedSeconds: 0,
    runningSince: now,
    status: "running",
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
