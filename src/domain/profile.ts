import { parseCustomActivities, type CustomActivity } from "./customActivities.ts";
import { normalizeSessionSettings, rewardForSession, type Session } from "./session.ts";
import { additionalCompanions, isCompanionId, starterCompanions, type CompanionId } from "./companions.ts";

type Completion = {
  sessionId: string;
  activityId: string;
  completedAt: number;
  reward: number;
  activitySnapshot?: { title: string; seconds: number | null };
};

export type FriendUnlock = { friendId: CompanionId; session: Session };

export type Profile = {
  version: 1;
  companion: CompanionId;
  unlockedCompanionIds?: CompanionId[];
  homeCompanionIds?: CompanionId[];
  recentCompanionIds?: CompanionId[];
  savedIds: string[];
  completed: Completion[];
  familiarity: number;
  customActivities?: CustomActivity[];
  familiarityTotal?: number;
  familiarityResetCount?: number;
  pendingFriendUnlock?: FriendUnlock;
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

export function unlockedCompanions(profile: Profile): readonly CompanionId[] {
  return profile.unlockedCompanionIds ?? starterCompanions;
}

export function homeCompanions(profile: Profile): readonly CompanionId[] {
  return profile.homeCompanionIds ?? starterCompanions;
}

function replaceHomeSlot(profile: Profile, id: CompanionId): CompanionId[] {
  const slots = [...homeCompanions(profile)];
  if (slots.includes(id)) return slots;
  const recent = profile.recentCompanionIds ?? [];
  let replacement = -1;
  let oldest = -1;
  for (const [index, occupant] of slots.entries()) {
    if (occupant === profile.companion) continue;
    const rank = recent.indexOf(occupant);
    const age = rank < 0 ? recent.length : rank;
    if (age > oldest) {
      replacement = index;
      oldest = age;
    }
  }
  if (replacement !== -1) slots[replacement] = id;
  return slots;
}

export function chooseCompanion(profile: Profile, id: CompanionId): Profile {
  if (!unlockedCompanions(profile).includes(id)) return profile;
  if (profile.companion === id && profile.recentCompanionIds?.[0] === id) return profile;
  return {
    ...profile,
    companion: id,
    homeCompanionIds: replaceHomeSlot(profile, id),
    recentCompanionIds: [id, ...(profile.recentCompanionIds ?? []).filter(previous => previous !== id)],
  };
}

export function prepareFriendDemo(profile: Profile): Profile {
  if (profile.familiarity === 99) return profile;
  return { ...profile, familiarity: 99, familiarityTotal: totalFamiliarity(profile) };
}

function totalFamiliarity(profile: Profile) {
  return profile.familiarityTotal ??
    Math.max(profile.familiarity, profile.completed.reduce((value, entry) => value + entry.reward, 0));
}

function readCompanions(value: unknown): CompanionId[] {
  return Array.isArray(value) ? [...new Set(value.filter(isCompanionId))] : [];
}

function parseUnlock(
  raw: unknown,
  available: readonly CompanionId[],
  completions: readonly Completion[],
): FriendUnlock | undefined {
  if (!isRecord(raw) || !isCompanionId(raw.friendId) ||
    !available.includes(raw.friendId) || !isRecord(raw.session)) return;
  const saved = raw.session;
  const completion = completions.find(entry => entry.sessionId === saved.id && entry.activityId === saved.activityId);
  if (!completion || saved.status !== "completed" ||
    (saved.energy !== "low" && saved.energy !== "medium" && saved.energy !== "high") ||
    (saved.durationSeconds !== null &&
      (!isNonnegativeInteger(saved.durationSeconds) || saved.durationSeconds < 15 || saved.durationSeconds > 3600)) ||
    typeof saved.elapsedSeconds !== "number" || !Number.isFinite(saved.elapsedSeconds) || saved.elapsedSeconds < 0) return;
  return {
    friendId: raw.friendId,
    session: {
      id: completion.sessionId,
      activityId: completion.activityId,
      energy: saved.energy,
      durationSeconds: saved.durationSeconds,
      elapsedSeconds: saved.elapsedSeconds,
      runningSince: null,
      status: "completed",
      settings: normalizeSessionSettings(saved.settings),
      ...(isCompanionId(saved.companionId) && available.includes(saved.companionId) ? { companionId: saved.companionId } : {}),
      ...(typeof saved.promptIndex === "number" && Number.isInteger(saved.promptIndex) && saved.promptIndex >= -1
        ? { promptIndex: saved.promptIndex } : {}),
      ...(typeof saved.nextPromptAt === "number" && Number.isFinite(saved.nextPromptAt) && saved.nextPromptAt >= 0
        ? { nextPromptAt: saved.nextPromptAt } : {}),
    },
  };
}

export function acknowledgeFriendUnlock(profile: Profile, sessionId: string): Profile {
  if (profile.pendingFriendUnlock?.session.id !== sessionId) return profile;
  const { pendingFriendUnlock: _dismissed, ...next } = profile;
  return next;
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
  const unlocked = [...new Set<CompanionId>([...starterCompanions, ...readCompanions(stored.unlockedCompanionIds)])];
  const companion = isCompanionId(stored.companion) && unlocked.includes(stored.companion)
    ? stored.companion : initialProfile.companion;
  const recent = readCompanions(stored.recentCompanionIds).filter(id => unlocked.includes(id));
  const slots = [...new Set([
    ...readCompanions(stored.homeCompanionIds).filter(id => unlocked.includes(id)),
    ...starterCompanions,
  ])].slice(0, 3);
  if (!slots.includes(companion)) slots[2] = companion;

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
  const hasTotal = isNonnegativeInteger(stored.familiarityTotal);
  const score = hasReset || hasTotal ? rawScore : Math.max(rawScore, historyTotal);
  const crossed = score >= 100;
  const familiarity = crossed ? 0 : score;
  const total = Math.max(
    historyTotal,
    isNonnegativeInteger(stored.familiarityTotal) ? stored.familiarityTotal : 0,
    hasReset || hasTotal ? 0 : score,
  );
  const resetCount = Math.min(
    (hasReset ? (stored.familiarityResetCount as number) : 0) +
      (crossed ? 1 : 0),
    Number.MAX_SAFE_INTEGER,
  );

  const unlock = parseUnlock(stored.pendingFriendUnlock, unlocked, completed.slice(0, historyLimit));
  return {
    version: 1,
    ...(unlocked.length > starterCompanions.length ? { unlockedCompanionIds: unlocked } : {}),
    ...(Array.isArray(stored.homeCompanionIds) || !starterCompanions.some(id => id === companion) ? { homeCompanionIds: slots } : {}),
    ...(recent.length ? { recentCompanionIds: recent } : {}),
    ...(unlock ? { pendingFriendUnlock: unlock } : {}),
    ...(customActivities.length ? { customActivities } : {}),
    companion,
    savedIds,
    completed: completed.slice(0, historyLimit),
    familiarity,
    ...(hasReset || crossed
      ? {
          familiarityTotal: total,
          familiarityResetCount: resetCount,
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
  roll = Math.random(),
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
  const total = Math.min(totalFamiliarity(profile) + reward, Number.MAX_SAFE_INTEGER);
  const unlocked = unlockedCompanions(profile);
  const remainingFriends = additionalCompanions.filter(id => !unlocked.includes(id));
  const friend = crossed && remainingFriends.length
    ? remainingFriends[Math.min(remainingFriends.length - 1, Math.floor(Math.max(0, Number.isFinite(roll) ? roll : 0) * remainingFriends.length))]
    : undefined;
  return {
    ...profile,
    completed: completed.slice(0, historyLimit),
    familiarity: score % 100,
    familiarityTotal: total,
    ...(friend ? {
      unlockedCompanionIds: [...unlocked, friend],
      homeCompanionIds: replaceHomeSlot(profile, friend),
      pendingFriendUnlock: {
        friendId: friend,
        session: { ...session, companionId: session.companionId ?? profile.companion },
      },
    } : {}),
    ...(crossed
      ? {
          familiarityResetCount: Math.min(
            (profile.familiarityResetCount ?? 0) + 1,
            Number.MAX_SAFE_INTEGER,
          ),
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
