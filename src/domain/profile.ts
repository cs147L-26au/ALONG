import { parseCustomActivities, type CustomActivity } from "./customActivities.ts";
import { rewardForSession, type Session } from "./session.ts";

type Completion = {
  sessionId: string;
  activityId: string;
  completedAt: number;
  reward: number;
  activitySnapshot?: { title: string; seconds: number | null };
};

export type Profile = {
  version: 1;
  companion: "sleepy" | "rabbit" | "tabby";
  savedIds: string[];
  completed: Completion[];
  familiarity: number;
  customActivities?: CustomActivity[];
  familiarityTotal?: number;
  familiarityResetCount?: number;
  pendingCompanionNotice?: boolean;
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

  const customActivities = parseCustomActivities(stored.customActivities);
  const validIdSet = new Set([...validIds, ...customActivities.map(item => item.id)]);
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
      const snapshot = entry.activitySnapshot;
      const activitySnapshot = activityId.startsWith("custom-") && isRecord(snapshot) &&
        typeof snapshot.title === "string" && snapshot.title.trim().length > 0 && snapshot.title.length <= 200 &&
        (snapshot.seconds === null || (isNonnegativeInteger(snapshot.seconds) && snapshot.seconds >= 15 && snapshot.seconds <= 3600))
          ? { title: snapshot.title, seconds: snapshot.seconds as number | null } : undefined;
      completed.push({ sessionId, activityId, completedAt, reward, ...(activitySnapshot ? { activitySnapshot } : {}) });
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
  const hasReset =
    isNonnegativeInteger(stored.familiarityResetCount) &&
    stored.familiarityResetCount > 0;
  const rawScore = isNonnegativeInteger(stored.familiarity)
    ? stored.familiarity
    : historyTotal;
  const score = hasReset ? rawScore : Math.max(rawScore, historyTotal);
  const crossed = score >= 100;
  const familiarity = crossed ? 0 : score;
  const total = Math.max(
    historyTotal,
    isNonnegativeInteger(stored.familiarityTotal) ? stored.familiarityTotal : 0,
    hasReset ? 0 : score,
  );
  const resetCount = Math.min(
    (hasReset ? (stored.familiarityResetCount as number) : 0) +
      (crossed ? 1 : 0),
    Number.MAX_SAFE_INTEGER,
  );

  return {
    version: 1,
    ...(customActivities.length ? { customActivities } : {}),
    companion,
    savedIds,
    completed: completed.slice(0, historyLimit),
    familiarity,
    ...(hasReset || crossed
      ? {
          familiarityTotal: total,
          familiarityResetCount: resetCount,
          pendingCompanionNotice:
            crossed || stored.pendingCompanionNotice === true,
        }
      : isNonnegativeInteger(stored.familiarityTotal)
        ? { familiarityTotal: total }
        : {}),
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

  const customActivity = profile.customActivities?.find(item => item.id === session.activityId);
  const entry = {
    sessionId: session.id,
    activityId: session.activityId,
    completedAt: now,
    reward,
    ...(customActivity ? { activitySnapshot: { title: customActivity.title, seconds: session.durationSeconds } } : {}),
  };
  const completed = [entry, ...profile.completed];
  const evicted = completed.slice(historyLimit);
  const score = profile.familiarity + reward;
  const crossed = score >= 100;
  const total = Math.min(
    (profile.familiarityTotal ??
      Math.max(
        profile.familiarity,
        profile.completed.reduce((sum, item) => sum + item.reward, 0),
      )) + reward,
    Number.MAX_SAFE_INTEGER,
  );
  return {
    ...profile,
    completed: completed.slice(0, historyLimit),
    familiarity: crossed ? 0 : score,
    familiarityTotal: total,
    ...(crossed
      ? {
          familiarityResetCount: Math.min(
            (profile.familiarityResetCount ?? 0) + 1,
            Number.MAX_SAFE_INTEGER,
          ),
          pendingCompanionNotice: true,
        }
      : {}),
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

export function acknowledgeCompanionNotice(profile: Profile): Profile {
  return profile.pendingCompanionNotice
    ? { ...profile, pendingCompanionNotice: false }
    : profile;
}
