import test from "node:test";
import assert from "node:assert/strict";
import {
  acknowledgeFriendUnlock, chooseCompanion, homeCompanions, initialProfile,
  parseProfile, prepareFriendDemo, recordCompletion, unlockedCompanions, type Profile,
} from "../src/domain/profile.ts";
import { companionIds, additionalCompanions } from "../src/domain/companions.ts";
import { createSession, finishSession, continueSession } from "../src/domain/session.ts";
import { normalizeDocument } from "../src/storage/cloudDocuments.ts";

const complete = (id: string, energy: "low" | "medium" | "high" = "low") =>
  finishSession(createSession(id, "water", energy, null, 0), 1);
const restore = (p: Profile) => parseProfile(normalizeDocument("profile", JSON.stringify(p)), ["water"]);

test("each energy awards its original points and only completion triggers unlock", () => {
  for (const [energy, reward] of [["low", 5], ["medium", 8], ["high", 10]] as const) {
    const profile = recordCompletion(initialProfile, complete(energy, energy), 1);
    assert.equal(profile.familiarity, reward);
    assert.equal(profile.familiarityTotal, reward);
    assert.equal(profile.pendingFriendUnlock, undefined);
  }
});

test("100 points unlocks one remaining friend and preserves the exact overflow and history", () => {
  for (const [start, energy, overflow] of [[99, "low", 4], [95, "medium", 3], [90, "high", 0]] as const) {
    const base: Profile = { ...initialProfile, companion: "rabbit", familiarity: start, savedIds: ["water"] };
    const profile = recordCompletion(base, complete("threshold", energy), 1, 0.999);
    assert.equal(profile.familiarity, overflow);
    assert.equal(profile.familiarityTotal, 100 + overflow);
    assert.equal(profile.familiarityResetCount, 1);
    assert.equal(profile.pendingFriendUnlock?.friendId, "alpaca");
    assert.equal(profile.pendingFriendUnlock?.session.companionId, "rabbit");
    assert.equal(profile.companion, "rabbit");
    assert.deepEqual(profile.savedIds, ["water"]);
    assert.equal(profile.completed.length, 1);
    assert.deepEqual(homeCompanions(profile), ["alpaca", "rabbit", "tabby"]);
    assert.equal(recordCompletion(profile, complete("threshold", energy), 2, 0), profile);
  }
});

test("unlock receipt and exact result survive the cloud document round trip and dismissal", () => {
  const boosted = prepareFriendDemo(initialProfile);
  const pending = restore(recordCompletion(boosted, complete("first"), 1, 0));
  assert.equal(pending.familiarity, 4);
  assert.equal(pending.familiarityTotal, 5);
  assert.equal(pending.pendingFriendUnlock?.friendId, "hamster");
  assert.equal(pending.pendingFriendUnlock?.session.status, "completed");
  const restored = restore(acknowledgeFriendUnlock(pending, "first"));
  assert.equal(restored.pendingFriendUnlock, undefined);
  assert.ok(unlockedCompanions(restored).includes("hamster"));
  assert.equal(recordCompletion(restored, complete("first"), 3, 0.8), restored);
});

test("Friends can rejoin the three Home slots and the least recently selected noncurrent friend is replaced", () => {
  let profile = chooseCompanion(initialProfile, "rabbit");
  profile = chooseCompanion(profile, "tabby");
  profile = recordCompletion(prepareFriendDemo(profile), complete("friend"), 1, 0);
  assert.deepEqual(homeCompanions(profile), ["hamster", "rabbit", "tabby"]);
  assert.equal(profile.companion, "tabby");
  assert.equal(chooseCompanion(profile, "fox"), profile);

  profile = chooseCompanion(chooseCompanion(profile, "hamster"), "sleepy");
  assert.deepEqual(homeCompanions(profile), ["hamster", "sleepy", "tabby"]);
  assert.equal(profile.companion, "sleepy");
  assert.ok(unlockedCompanions(restore(profile)).includes("rabbit"));
  assert.deepEqual(homeCompanions(restore(profile)), homeCompanions(profile));
});

test("each remaining friend can unlock once, and a full collection retains instant score rollover", () => {
  let profile = initialProfile;
  for (const friend of additionalCompanions) {
    profile = restore(recordCompletion(prepareFriendDemo(profile), complete(friend), 1, 0));
    assert.equal(profile.pendingFriendUnlock?.friendId, friend);
    profile = acknowledgeFriendUnlock(profile, friend);
  }
  assert.deepEqual(unlockedCompanions(profile), companionIds);
  const final = restore(recordCompletion(prepareFriendDemo(profile), complete("after-all"), 1, 0));
  assert.equal(final.pendingFriendUnlock, undefined);
  assert.equal(final.familiarity, 4);
  assert.equal(final.familiarityTotal, 35);
  assert.deepEqual(unlockedCompanions(final), companionIds);
});

test("early stopping and continuation never award duplicate points or unlocks", () => {
  const base: Profile = { ...initialProfile, familiarity: 95 };
  const early = finishSession(createSession("early", "water", "low", 60, 0), 1000);
  assert.equal(recordCompletion(base, early, 1000), base);
  const session = complete("same");
  const crossed = recordCompletion(base, session, 1, 0);
  const again = finishSession(continueSession(session, 2), 60002);
  assert.equal(recordCompletion(crossed, again, 60002, 0.9), crossed);
});

test("legacy points and notices migrate without retrospectively unlocking friends", () => {
  const legacy = { ...initialProfile, companion: "tabby", familiarity: 217, pendingCompanionNotice: true };
  const migrated = parseProfile(JSON.stringify(legacy), ["water"]);
  assert.equal(migrated.familiarity, 0);
  assert.equal(migrated.familiarityTotal, 217);
  assert.equal(migrated.familiarityResetCount, 1);
  assert.equal(migrated.pendingFriendUnlock, undefined);
  assert.equal(migrated.companion, "tabby");
  assert.equal(unlockedCompanions(migrated).length, 3);
  assert.deepEqual(restore(migrated), migrated);
});
