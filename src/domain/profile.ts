import { rewardForSession, type Session } from "./session.ts";

type Completion = {
  sessionId: string;
  activityId: string;
  completedAt: number;
  reward: number;
};

export type Profile = {
  version: 1;
  companion: "sleepy" | "rabbit" | "tabby";
  savedIds: string[];
  completed: Completion[];
  familiarity: number;
  // Keep IDs after their entries leave visible history so replay cannot grant credit again.
  creditedSessionIds?: string[];
};

export const initialProfile: Profile = {
  version: 1,
  companion: "sleepy",
  savedIds: [],
  completed: [],
  familiarity: 0,
};

const historyLimit = 100;

function isRecord(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function isId(value: unknown): value is string {
  return typeof value === "string" && value.trim().length > 0;
}

function isNonnegativeInteger(value: unknown): value is number {
  return typeof value === "number" && Number.isSafeInteger(value) && value >= 0;
}

export function parseProfile(
  raw: string | null,
  validIds: readonly string[],
): Profile {
  if (raw === null) return initialProfile;

  let stored: unknown;
  try {
    stored = JSON.parse(raw);
  } catch {
    return initialProfile;
  }
  if (!isRecord(stored) || stored.version !== 1) return initialProfile;

  const validIdSet = new Set(validIds);
  const savedIds = Array.isArray(stored.savedIds)
    ? [
        ...new Set(
          stored.savedIds.filter(
            (id): id is string => isId(id) && validIdSet.has(id),
          ),
        ),
      ]
    : [];
  const companion =
    stored.companion === "rabbit" || stored.companion === "tabby"
      ? stored.companion
      : initialProfile.companion;

  const completed: Completion[] = [];
  const seen = new Set<string>();
  if (Array.isArray(stored.completed)) {
    for (const entry of stored.completed) {
      if (!isRecord(entry)) continue;

      const { sessionId, activityId, completedAt, reward } = entry;
      if (
        !isId(sessionId) ||
        seen.has(sessionId) ||
        !isId(activityId) ||
        !validIdSet.has(activityId) ||
        !isNonnegativeInteger(completedAt) ||
        (reward !== 5 && reward !== 8 && reward !== 10)
      ) {
        continue;
      }

      seen.add(sessionId);
      completed.push({ sessionId, activityId, completedAt, reward });
    }
  }

  const creditedSessionIds = new Set(
    Array.isArray(stored.creditedSessionIds)
      ? stored.creditedSessionIds.filter(isId)
      : [],
  );
  for (const { sessionId } of completed.slice(historyLimit))
    creditedSessionIds.add(sessionId);
  for (const { sessionId } of completed.slice(0, historyLimit))
    creditedSessionIds.delete(sessionId);

  const historyTotal = completed.reduce(
    (total, entry) => total + entry.reward,
    0,
  );
  const familiarity = isNonnegativeInteger(stored.familiarity)
    ? Math.max(stored.familiarity, historyTotal)
    : historyTotal;

  return {
    version: 1,
    companion,
    savedIds,
    completed: completed.slice(0, historyLimit),
    familiarity,
    ...(creditedSessionIds.size > 0
      ? { creditedSessionIds: [...creditedSessionIds] }
      : {}),
  };
}

export function toggleSaved(profile: Profile, id: string): Profile {
  const savedIds = profile.savedIds.includes(id)
    ? profile.savedIds.filter((savedId) => savedId !== id)
    : [id, ...profile.savedIds];
  return { ...profile, savedIds };
}

export function recordCompletion(
  profile: Profile,
  session: Session,
  now: number,
): Profile {
  const reward = rewardForSession(session);
  if (
    reward === 0 ||
    profile.completed.some(({ sessionId }) => sessionId === session.id) ||
    profile.creditedSessionIds?.includes(session.id)
  ) {
    return profile;
  }

  const entry = {
    sessionId: session.id,
    activityId: session.activityId,
    completedAt: now,
    reward,
  };
  const completed = [entry, ...profile.completed];
  const evicted = completed.slice(historyLimit);
  return {
    ...profile,
    completed: completed.slice(0, historyLimit),
    familiarity: Math.min(
      profile.familiarity + reward,
      Number.MAX_SAFE_INTEGER,
    ),
    ...(evicted.length > 0
      ? {
          creditedSessionIds: [
            ...(profile.creditedSessionIds ?? []),
            ...evicted.map(({ sessionId }) => sessionId),
          ],
        }
      : {}),
  };
}
