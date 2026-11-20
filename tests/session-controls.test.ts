import assert from "node:assert/strict";
import test from "node:test";
import {
  DEFAULT_SESSION_SETTINGS,
  PROMPT_GAP_SECONDS,
  createSession,
  elapsed,
  remaining,
  pauseSession,
  resumeSession,
  finishSession,
  stopSession,
  sessionSettings,
  updateSessionSettings,
  addSessionMinute,
  advanceSessionPrompt,
  parseSessionSettings,
  rewardForSession,
} from "../src/domain/session.ts";
import { companionPrompts } from "../src/data/companionPrompts.ts";
import { initialProfile, recordCompletion } from "../src/domain/profile.ts";

test("adding a minute preserves running elapsed time, identity and settings", () => {
  const current = createSession("s", "water", "low", 15, 1000);
  const next = addSessionMinute(current, 4250);
  assert.equal(next.durationSeconds, 75);
  assert.equal(next.id, current.id);
  assert.equal(next.runningSince, current.runningSince);
  assert.equal(next.status, "running");
  assert.equal(elapsed(next, 4250), 3.25);
  assert.equal(remaining(next, 4250), 71.75);
  assert.deepEqual(next.settings, current.settings);
});

test("adding a minute to a paused activity keeps it paused", () => {
  const current = pauseSession(
    createSession("s", "water", "low", 15, 1000),
    4250,
  );
  const next = addSessionMinute(current, 100000);
  assert.equal(next.status, "paused");
  assert.equal(next.runningSince, null);
  assert.equal(elapsed(next, 200000), 3.25);
  assert.equal(remaining(next, 200000), 71.75);
  assert.equal(rewardForSession(next), 0);
});

test("one-hour limit rejects a partial minute and accepts an exact full minute", () => {
  const tooLong = createSession("s", "water", "low", 3599, 0);
  assert.equal(addSessionMinute(tooLong, 0), tooLong);
  const fits = createSession("s", "water", "low", 3540, 0);
  const full = addSessionMinute(fits, 0);
  assert.equal(full.durationSeconds, 3600);
  assert.equal(addSessionMinute(full, 0), full);
});

test("no timer and ended sessions cannot be extended through Activity settings", () => {
  const untimed = createSession("s", "water", "low", null, 0);
  assert.equal(addSessionMinute(untimed, 1000), untimed);
  const completed = finishSession(
    createSession("s", "water", "low", 15, 0),
    15000,
  );
  const stopped = stopSession(createSession("s2", "water", "low", 15, 0), 1000);
  assert.equal(addSessionMinute(completed, 20000), completed);
  assert.equal(addSessionMinute(stopped, 20000), stopped);
});

test("a click at the deadline completes the session without reviving or double crediting it", () => {
  const expired = addSessionMinute(
    createSession("s", "water", "low", 15, 0),
    15000,
  );
  assert.equal(expired.status, "completed");
  assert.equal(expired.durationSeconds, 15);
  const credited = recordCompletion(initialProfile, expired, 15000);
  assert.equal(credited.familiarity, 5);
  assert.equal(recordCompletion(credited, expired, 20000), credited);
});

test("display, mute and caption options never change the clock or one another", () => {
  const current = createSession("s", "water", "low", 180, 0);
  const hidden = updateSessionSettings(
    current,
    { timerDisplay: "hidden" },
    10000,
  );
  const muted = updateSessionSettings(hidden, { muted: true }, 10000);
  assert.equal(elapsed(muted, 10000), 10);
  assert.equal(remaining(muted, 10000), 170);
  assert.equal(sessionSettings(muted).showCaptions, true);
  const captionsOff = updateSessionSettings(
    muted,
    { showCaptions: false },
    10000,
  );
  const unmuted = updateSessionSettings(captionsOff, { muted: false }, 10000);
  assert.equal(sessionSettings(unmuted).showCaptions, false);
  assert.equal(sessionSettings(unmuted).timerDisplay, "hidden");
  assert.equal(unmuted.runningSince, current.runningSince);
  assert.equal(unmuted.durationSeconds, current.durationSeconds);
});

test("preferences restore valid choices, discard corrupt fields and leave defaults unshared", () => {
  const preferences = {
    timerDisplay: "elapsed",
    promptFrequency: "request",
    showCaptions: false,
    muted: true,
  } as const;
  assert.deepEqual(
    parseSessionSettings(JSON.stringify(preferences)),
    preferences,
  );
  for (const raw of [
    null,
    "bad JSON",
    "null",
    "[]",
    '"text"',
    '{"timerDisplay":"invalid","showCaptions":"false"}',
  ]) {
    assert.deepEqual(parseSessionSettings(raw), DEFAULT_SESSION_SETTINGS);
  }
  const first = createSession("a", "water", "low", 180, 0, preferences);
  const second = createSession("b", "water", "low", 180, 0);
  assert.deepEqual(sessionSettings(first), preferences);
  assert.deepEqual(sessionSettings(second), DEFAULT_SESSION_SETTINGS);
  assert.notEqual(first.settings, preferences);
});

test("existing sessions from before Fast Refresh receive safe default controls", () => {
  const legacy = createSession("s", "water", "low", 180, 0);
  delete legacy.settings;
  delete legacy.promptIndex;
  delete legacy.nextPromptAt;
  assert.deepEqual(sessionSettings(legacy), DEFAULT_SESSION_SETTINGS);
  assert.equal(advanceSessionPrompt(legacy, 3, 0).promptIndex, 0);
});

test("Occasional starts with the first original line and waits a full active minute", () => {
  const first = advanceSessionPrompt(
    createSession("s", "water", "low", 180, 0),
    3,
    0,
  );
  assert.equal(first.promptIndex, 0);
  assert.equal(PROMPT_GAP_SECONDS, 60);
  assert.equal(advanceSessionPrompt(first, 3, 59999), first);
  assert.equal(advanceSessionPrompt(first, 3, 60000).promptIndex, 1);
});

test("pausing excludes wall-clock time from automatic prompt progression", () => {
  const first = advanceSessionPrompt(
    createSession("s", "water", "low", null, 0),
    3,
    0,
  );
  const paused = pauseSession(first, 20000);
  assert.equal(advanceSessionPrompt(paused, 3, 200000), paused);
  const resumed = resumeSession(paused, 200000);
  assert.equal(advanceSessionPrompt(resumed, 3, 239999), resumed);
  assert.equal(advanceSessionPrompt(resumed, 3, 240000).promptIndex, 1);
});

test("On request starts empty, advances only on demand and never loops exhausted lines", () => {
  let current = createSession("s", "water", "low", null, 0, {
    ...DEFAULT_SESSION_SETTINGS,
    promptFrequency: "request",
  });
  assert.equal(current.promptIndex, -1);
  assert.equal(advanceSessionPrompt(current, 3, 100000), current);
  for (let index = 0; index < 3; index++) {
    current = advanceSessionPrompt(current, 3, 100000, true);
    assert.equal(current.promptIndex, index);
  }
  assert.equal(advanceSessionPrompt(current, 3, 200000, true), current);
  const paused = pauseSession(current, 200000);
  assert.equal(advanceSessionPrompt(paused, 3, 300000, true), paused);
});

test("Quiet preserves the current line and returning to Occasional schedules a fresh quiet minute", () => {
  const first = advanceSessionPrompt(
    createSession("s", "water", "low", null, 0),
    3,
    0,
  );
  const quiet = updateSessionSettings(
    first,
    { promptFrequency: "quiet" },
    10000,
  );
  assert.equal(advanceSessionPrompt(quiet, 3, 500000), quiet);
  assert.equal(quiet.promptIndex, 0);
  assert.equal(sessionSettings(quiet).showCaptions, true);
  const occasional = updateSessionSettings(
    quiet,
    { promptFrequency: "occasional" },
    500000,
  );
  assert.equal(advanceSessionPrompt(occasional, 3, 559999), occasional);
  assert.equal(advanceSessionPrompt(occasional, 3, 560000).promptIndex, 1);
});

test("mute and caption visibility do not stop or restart the prompt sequence", () => {
  const first = advanceSessionPrompt(
    createSession("s", "water", "low", null, 0),
    3,
    0,
  );
  const silent = updateSessionSettings(
    first,
    { muted: true, showCaptions: false },
    10000,
  );
  assert.equal(silent.nextPromptAt, first.nextPromptAt);
  const second = advanceSessionPrompt(silent, 3, 60000);
  assert.equal(second.promptIndex, 1);
  assert.equal(sessionSettings(second).muted, true);
  assert.equal(sessionSettings(second).showCaptions, false);
});

test("ended sessions never advance captions or accept control changes", () => {
  const ended = finishSession(createSession("s", "water", "low", 15, 0), 15000);
  assert.equal(advanceSessionPrompt(ended, 3, 20000, true), ended);
  assert.equal(updateSessionSettings(ended, { muted: true }, 20000), ended);
});

test("all eighteen activities have exactly their three nonempty original captions", () => {
  assert.equal(Object.keys(companionPrompts).length, 18);
  for (const lines of Object.values(companionPrompts)) {
    assert.equal(lines.length, 3);
    assert.ok(
      lines.every((line) => typeof line === "string" && line.length > 0),
    );
  }
  assert.equal(
    companionPrompts.water[0],
    "If you like, notice the color of your cup before taking a sip.",
  );
});
