import test from "node:test";
import assert from "node:assert/strict";
import { acknowledgeCompanionNotice, initialProfile, parseProfile, recordCompletion, type Profile } from "../src/domain/profile.ts";
import { createSession, finishSession, continueSession } from "../src/domain/session.ts";

const complete = (id: string, energy: "low" | "medium" | "high" = "low") => finishSession(createSession(id, "low0", energy, null, 0), 1);

test("familiarity awards Low 5, Medium 8 and High 10 points", () => {
  for (const [energy, reward] of [["low", 5], ["medium", 8], ["high", 10]] as const) {
    const profile = recordCompletion(initialProfile, complete(energy, energy), 1);
    assert.equal(profile.familiarity, reward);
    assert.equal(profile.familiarityTotal, reward);
    assert.equal(profile.pendingCompanionNotice, undefined);
  }
});

test("reaching or passing 100 resets to zero and keeps history, bookmarks and selected companion", () => {
  for (const start of [90, 95, 99]) {
    const base: Profile = { ...initialProfile, companion: "rabbit", familiarity: start, savedIds: ["low0"] };
    const profile = recordCompletion(base, complete("threshold", "high"), 1);
    assert.equal(profile.familiarity, 0);
    assert.equal(profile.familiarityTotal, start + 10);
    assert.equal(profile.familiarityResetCount, 1);
    assert.equal(profile.pendingCompanionNotice, true);
    assert.equal(profile.companion, "rabbit");
    assert.deepEqual(profile.savedIds, ["low0"]);
    assert.equal(profile.completed.length, 1);
    assert.deepEqual(recordCompletion(profile, complete("threshold", "high"), 2), profile);
  }
});

test("pending notice survives restart; dismissal and reset persist without resurrecting history points", () => {
  let profile: Profile = initialProfile;
  for (let n = 0; n < 20; n++) profile = recordCompletion(profile, complete(String(n)), 1);
  const pending = parseProfile(JSON.stringify(profile), ["low0"]);
  assert.equal(pending.familiarity, 0);
  assert.equal(pending.pendingCompanionNotice, true);
  assert.equal(pending.completed.length, 20);
  const dismissed = acknowledgeCompanionNotice(pending);
  const restored = parseProfile(JSON.stringify(dismissed), ["low0"]);
  assert.equal(restored.familiarity, 0);
  assert.equal(restored.familiarityTotal, 100);
  assert.equal(restored.pendingCompanionNotice, false);
  assert.deepEqual(recordCompletion(restored, complete("0"), 3), restored);
  const next = recordCompletion(restored, complete("next", "medium"), 4);
  assert.equal(next.familiarity, 8);
  assert.equal(next.familiarityTotal, 108);
  assert.equal(next.pendingCompanionNotice, false);
});

test("early stopping and continuation never award duplicate points or trigger a second reset", () => {
  const base: Profile = { ...initialProfile, familiarity: 95 };
  const early = finishSession(createSession("early", "low0", "low", 60, 0), 1000);
  assert.deepEqual(recordCompletion(base, early, 1000), base);
  const session = complete("same");
  const crossed = recordCompletion(base, session, 1);
  // Continuing retains the session ID; any later completion must still be deduplicated.
  const again = finishSession(continueSession(session, 2), 60002);
  assert.deepEqual(recordCompletion(crossed, again, 60002), crossed);
});

test("legacy scores above 100 migrate once without unlocking companions", () => {
  const legacy = { ...initialProfile, companion: "tabby", familiarity: 217, savedIds: ["low0"] };
  const migrated = parseProfile(JSON.stringify(legacy), ["low0"]);
  assert.equal(migrated.familiarity, 0);
  assert.equal(migrated.familiarityTotal, 217);
  assert.equal(migrated.familiarityResetCount, 1);
  assert.equal(migrated.pendingCompanionNotice, true);
  assert.equal(migrated.companion, "tabby");
  assert.deepEqual(parseProfile(JSON.stringify(migrated), ["low0"]), migrated);
});
