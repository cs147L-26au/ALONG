import assert from "node:assert/strict";
import test from "node:test";
import {
  createSession,
  continueSession,
  finishSession,
  stopSession,
  elapsed,
  remaining,
  pauseSession,
  resumeSession,
  updateSessionSettings,
  advanceSessionPrompt,
} from "../src/domain/session.ts";
import {
  initialProfile,
  recordCompletion,
  parseProfile,
} from "../src/domain/profile.ts";
const completed = () =>
  finishSession(createSession("same-session", "water", "low", 15, 1000), 16000);
test("continue adds one minute while preserving elapsed time, ID, settings and prompt progress", () => {
  const original = advanceSessionPrompt(
    updateSessionSettings(
      createSession("same-session", "water", "low", 15, 1000),
      { muted: true },
      1000,
    ),
    3,
    1000,
  );
  const end = finishSession(original, 16000);
  const next = continueSession(end, 50000);
  assert.equal(next.id, end.id);
  assert.equal(next.durationSeconds, 75);
  assert.equal(elapsed(next, 50000), 15);
  assert.equal(remaining(next, 50000), 60);
  assert.equal(next.status, "running");
  assert.equal(next.promptIndex, end.promptIndex);
  assert.deepEqual(next.settings, end.settings);
  assert.equal(next.continuationCount, 1);
});
test("repeated continue clicks on an active session are no-ops", () => {
  const next = continueSession(completed(), 50000);
  assert.equal(continueSession(next, 50001), next);
  assert.equal(next.durationSeconds, 75);
});
test("multiple completed extensions keep a single reward and history entry, including after reload", () => {
  let current = completed();
  let profile = recordCompletion(initialProfile, current, 16000);
  for (let i = 0; i < 3; i++) {
    const start = 50000 + i * 100000;
    current = finishSession(continueSession(current, start), start + 60000);
    profile = parseProfile(
      JSON.stringify(recordCompletion(profile, current, start + 60000)),
      ["water"],
    );
  }
  assert.equal(current.continuationCount, 3);
  assert.equal(current.durationSeconds, 195);
  assert.equal(profile.familiarity, 5);
  assert.equal(profile.completed.length, 1);
  assert.equal(profile.completed[0].completedAt, 16000);
});
test("stopping after continuation keeps earlier credit without adding history or points", () => {
  const end = completed();
  const profile = recordCompletion(initialProfile, end, 16000);
  const stopped = stopSession(continueSession(end, 50000), 51000);
  assert.equal(stopped.status, "stopped");
  assert.equal(recordCompletion(profile, stopped, 51000), profile);
  assert.equal(continueSession(stopped, 52000), stopped);
});
test("untimed completion continues without introducing a timer or extra credit", () => {
  const end = finishSession(
    createSession("untimed", "water", "low", null, 1000),
    11000,
  );
  const next = continueSession(end, 50000);
  assert.equal(next.durationSeconds, null);
  assert.equal(elapsed(next, 50000), 10);
  assert.equal(remaining(next, 60000), null);
  const profile = recordCompletion(initialProfile, end, 11000);
  assert.equal(
    recordCompletion(profile, finishSession(next, 60000), 60000),
    profile,
  );
});
test("continuation enforces the complete-minute one-hour limit", () => {
  const exact = finishSession(
    createSession("hour", "water", "low", 3540, 0),
    3540000,
  );
  const last = continueSession(exact, 4000000);
  assert.equal(last.durationSeconds, 3600);
  const end = finishSession(last, 4060000);
  assert.equal(continueSession(end, 5000000), end);
  const near = finishSession(
    createSession("near", "water", "low", 3599, 0),
    3599000,
  );
  assert.equal(continueSession(near, 5000000), near);
});
test("continuation pause and resume count only active time", () => {
  const next = continueSession(completed(), 50000);
  const paused = pauseSession(next, 52000);
  assert.equal(elapsed(paused, 90000), 17);
  assert.equal(remaining(paused, 90000), 58);
  const resumed = resumeSession(paused, 100000);
  assert.equal(finishSession(resumed, 158000).status, "completed");
});
test("active and never-completed stopped sessions cannot continue", () => {
  const current = createSession("new", "water", "low", 15, 1000);
  assert.equal(continueSession(current, 2000), current);
  const paused = pauseSession(current, 2000);
  assert.equal(continueSession(paused, 3000), paused);
  const stopped = stopSession(current, 2000);
  assert.equal(continueSession(stopped, 3000), stopped);
});
