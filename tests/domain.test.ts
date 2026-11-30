import assert from "node:assert/strict";
import test from "node:test";

import {
  createDiscovery,
  createSuggestions,
  filterActivities,
  refreshSuggestions,
  undoSuggestions,
  type Energy,
} from "../src/domain/discovery.ts";
import {
  createSession,
  elapsed,
  finishSession,
  formatTime,
  pauseSession,
  remaining,
  resumeSession,
  rewardForSession,
  stopSession,
  validateDuration,
} from "../src/domain/session.ts";
import {
  initialProfile,
  parseProfile,
  recordCompletion,
  toggleSaved,
} from "../src/domain/profile.ts";

const energies: Energy[] = ["low", "medium", "high"];
const catalog = energies.flatMap((energy) =>
  Array.from({ length: 6 }, (_, index) => ({ id: energy + index, energy })),
);
const fixedRandom = () => 0.5;

test("suggestions draw three unique IDs from each matching energy", () => {
  const suggestions = createSuggestions(catalog, fixedRandom);
  for (const energy of energies) {
    assert.equal(new Set(suggestions.current[energy]).size, 3);
    assert.ok(suggestions.current[energy].every((id) => id.startsWith(energy)));
  }
});

test("refresh replaces the visible three without changing other energy groups", () => {
  const original = createSuggestions(catalog, fixedRandom);
  const refreshed = refreshSuggestions(
    original,
    "medium",
    catalog,
    fixedRandom,
  );
  assert.equal(new Set(refreshed.current.medium).size, 3);
  assert.ok(
    refreshed.current.medium.every(
      (id) => !original.current.medium.includes(id),
    ),
  );
  assert.deepEqual(refreshed.current.low, original.current.low);
  assert.deepEqual(refreshed.current.high, original.current.high);
});

test("undo restores just the most recent set for the selected energy", () => {
  const original = createSuggestions(catalog, fixedRandom);
  const low = refreshSuggestions(original, "low", catalog, fixedRandom);
  const high = refreshSuggestions(low, "high", catalog, fixedRandom);
  const restored = undoSuggestions(high, "low");
  assert.deepEqual(restored.current.low, original.current.low);
  assert.deepEqual(restored.current.high, high.current.high);
  assert.deepEqual(undoSuggestions(restored, "low"), restored);
  assert.deepEqual(undoSuggestions(restored, "high"), original);
});

test("a new discovery starts at Low with a fresh draw and no undo history", () => {
  const first = createDiscovery(catalog, () => 0);
  const refreshed = refreshSuggestions(first.suggestions, "high", catalog, () => 0);
  assert.deepEqual(refreshed.current.high, ["high3", "high4", "high5"]);
  assert.deepEqual(refreshed.previous.high, ["high0", "high1", "high2"]);

  const next = createDiscovery(catalog, () => 0.99);
  assert.equal(next.energy, "low");
  assert.deepEqual(next.suggestions.current.low, ["low5", "low4", "low3"]);
  assert.deepEqual(next.suggestions.previous, {});
});

test("library filtering retains catalog order and matching entries", () => {
  assert.deepEqual(filterActivities(catalog, "all"), catalog);
  assert.deepEqual(
    filterActivities(catalog, "high").map(({ id }) => id),
    ["high0", "high1", "high2", "high3", "high4", "high5"],
  );
});

test("duration validation accepts integer seconds from 15 through 3600", () => {
  assert.equal(validateDuration(15), 15);
  assert.equal(validateDuration(3600), 3600);
  for (const seconds of [0, 14, 3601, 15.5, NaN, Infinity]) {
    assert.throws(() => validateDuration(seconds), RangeError);
    assert.throws(
      () => createSession("s", "low0", "low", seconds, 0),
      RangeError,
    );
  }
});

test("time display rounds fractional seconds up and pads seconds", () => {
  assert.equal(formatTime(0), "0:00");
  assert.equal(formatTime(0.01), "0:01");
  assert.equal(formatTime(65.1), "1:06");
  assert.equal(formatTime(3600), "60:00");
});

test("timer uses elapsed wall time and excludes time spent paused", () => {
  const running = createSession("s", "low0", "low", 15, 1000);
  const paused = pauseSession(running, 4250);
  assert.equal(paused.status, "paused");
  assert.equal(elapsed(paused, 100000), 3.25);
  assert.equal(remaining(paused, 100000), 11.75);
  const resumed = resumeSession(paused, 100000);
  assert.equal(resumed.status, "running");
  assert.equal(elapsed(resumed, 105000), 8.25);
  assert.equal(remaining(resumed, 105000), 6.75);
});

test("expired timers stay at zero and complete at or after the deadline", () => {
  const running = createSession("s", "low0", "low", 15, 0);
  assert.equal(remaining(running, 20000), 0);
  assert.equal(elapsed(running, 20000), 15);
  const completed = finishSession(running, 15000);
  assert.equal(completed.status, "completed");
  assert.equal(rewardForSession(completed), 5);
  assert.deepEqual(finishSession(completed, 20000), completed);
});

test("pausing at or after the timer deadline completes the activity", () => {
  const running = createSession("expiry", "low0", "low", 15, 1000);
  for (const now of [16000, 17000]) {
    const completed = pauseSession(running, now);
    assert.equal(completed.status, "completed");
    assert.equal(completed.elapsedSeconds, 15);
    assert.equal(completed.runningSince, null);
    assert.equal(rewardForSession(completed), 5);
    assert.equal(pauseSession(completed, now), completed);
  }
});

test("leaving untimed or early timed activity keeps zero reward", () => {
  for (const duration of [null, 15]) {
    const running = createSession("exit", "medium0", "medium", duration, 0);
    const paused = pauseSession(running, 2000);
    const stopped = stopSession(paused, 20000);
    assert.equal(stopped.status, "stopped");
    assert.equal(stopped.elapsedSeconds, 2);
    assert.equal(rewardForSession(stopped), 0);
    assert.equal(finishSession(stopped, 21000), stopped);
  }
});

test("leaving at the timer deadline preserves the completed activity", () => {
  const running = createSession("expiry", "high0", "high", 15, 1000);
  const completed = stopSession(running, 16000);
  assert.equal(completed.status, "completed");
  assert.equal(rewardForSession(completed), 10);
});

test("ending a timer early stops it with zero reward", () => {
  const running = createSession("s", "medium0", "medium", 15, 0);
  const stopped = finishSession(running, 14999);
  assert.equal(stopped.status, "stopped");
  assert.equal(rewardForSession(stopped), 0);
  assert.deepEqual(resumeSession(stopped, 20000), stopped);
});

test("untimed sessions complete manually with the reward for their energy", () => {
  for (const [energy, reward] of [
    ["low", 5],
    ["medium", 8],
    ["high", 10],
  ] as const) {
    const running = createSession("s", "activity", energy, null, 0);
    assert.equal(remaining(running, 15000), null);
    assert.equal(rewardForSession(running), 0);
    const completed = finishSession(running, 15000);
    assert.equal(completed.status, "completed");
    assert.equal(rewardForSession(completed), reward);
  }
});

test("bookmarks toggle independently and appear newest first", () => {
  const first = toggleSaved(initialProfile, "low0");
  const second = toggleSaved(first, "high1");
  assert.deepEqual(second.savedIds, ["high1", "low0"]);
  assert.deepEqual(toggleSaved(second, "low0").savedIds, ["high1"]);
  assert.deepEqual(initialProfile.savedIds, []);
});

test("profile fallback handles invalid JSON, root types, and unsupported versions", () => {
  for (const raw of [null, "{", "null", "[]", "15", '{"version":2}']) {
    assert.deepEqual(parseProfile(raw, ["low0"]), initialProfile);
  }
});

test("profile restore sanitizes malformed records and preserves valid fields", () => {
  const raw = JSON.stringify({
    version: 1,
    companion: "unknown",
    savedIds: ["low0", "gone", 2, "low0"],
    completed: [
      null,
      { sessionId: "valid", activityId: "low0", completedAt: 1000, reward: 5 },
      { sessionId: "valid", activityId: "low0", completedAt: 1000, reward: 5 },
      {
        sessionId: "invalid",
        activityId: "gone",
        completedAt: 1000,
        reward: 5,
      },
      {
        sessionId: "empty",
        activityId: "low0",
        completedAt: "bad",
        reward: -4,
      },
    ],
    familiarity: -20,
  });
  assert.deepEqual(parseProfile(raw, ["low0"]), {
    version: 1,
    companion: "sleepy",
    savedIds: ["low0"],
    completed: [
      { sessionId: "valid", activityId: "low0", completedAt: 1000, reward: 5 },
    ],
    familiarity: 5,
  });
});

test("recording a completed session only grants credit once", () => {
  const running = createSession("unique", "medium0", "medium", 15, 0);
  assert.deepEqual(
    recordCompletion(initialProfile, running, 0),
    initialProfile,
  );
  const stopped = finishSession(running, 14000);
  assert.deepEqual(
    recordCompletion(initialProfile, stopped, 14000),
    initialProfile,
  );
  const completed = finishSession(running, 15000);
  const profile = recordCompletion(initialProfile, completed, 15000);
  assert.equal(profile.familiarity, 8);
  assert.deepEqual(profile.completed, [
    {
      sessionId: "unique",
      activityId: "medium0",
      completedAt: 15000,
      reward: 8,
    },
  ]);
  assert.deepEqual(recordCompletion(profile, completed, 16000), profile);
});

test("history keeps the latest 100 entries without losing earned or duplicate credit", () => {
  const first = finishSession(
    createSession("first", "low0", "low", null, 0),
    1,
  );
  let profile = recordCompletion(initialProfile, first, 1);
  for (let index = 2; index <= 101; index++) {
    const session = finishSession(
      createSession(String(index), "low0", "low", null, 0),
      index,
    );
    profile = recordCompletion(profile, session, index);
  }
  const restored = parseProfile(JSON.stringify(profile), ["low0"]);
  assert.equal(restored.completed.length, 100);
  assert.equal(restored.completed[0].sessionId, "101");
  assert.equal(restored.completed[99].sessionId, "2");
  assert.equal(restored.familiarity, 5);
  assert.equal(restored.familiarityTotal, 505);
  assert.equal(restored.familiarityResetCount, 5);
  assert.deepEqual(recordCompletion(restored, first, 102), restored);
});

test("timers complete at the exact millisecond deadline after multiple pauses", () => {
  const running = createSession("s", "low0", "low", 15, 0);
  const firstResume = resumeSession(pauseSession(running, 8001), 9000);
  const secondResume = resumeSession(pauseSession(firstResume, 9008), 10000);
  assert.equal(remaining(secondResume, 16991), 0);
  assert.equal(finishSession(secondResume, 16991).status, "completed");
});
