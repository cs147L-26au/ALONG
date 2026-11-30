import assert from "node:assert/strict";
import test from "node:test";
import {
  DEFAULT_SESSION_SETTINGS, createSession, advanceSessionPrompt,
  updateSessionSettings, sessionSettings, pauseSession, resumeSession,
  continueSession, finishSession, parseSessionSettings,
} from "../src/domain/session.ts";
import { companionPrompts, promptsForActivity } from "../src/data/companionPrompts.ts";

const requestSettings = { ...DEFAULT_SESSION_SETTINGS, promptFrequency: "request" } as const;

test("On request exposes all twenty expanded captions only on explicit presses, then exhausts", () => {
  for (const id of [...Object.keys(companionPrompts), "custom-tea"]) {
    const lines = promptsForActivity(id);
    assert.equal(lines.length, 20);
    let session = createSession(id, id, "low", null, 0, requestSettings);
    assert.equal(session.promptIndex, -1);
    for (let index = 0; index < lines.length; index++) {
      assert.equal(advanceSessionPrompt(session, lines.length, 100000), session);
      session = advanceSessionPrompt(session, lines.length, 100000, true);
      assert.equal(session.promptIndex, index);
      assert.equal(promptsForActivity(session.activityId)[session.promptIndex!], lines[index]);
    }
    assert.equal(advanceSessionPrompt(session, lines.length, 200000, true), session);
    assert.equal(advanceSessionPrompt(session, lines.length, 300000), session);
  }
});

test("Occasional keeps the immediate first line and sixty active seconds between starts", () => {
  let session = createSession("occasional", "read", "medium", null, 0);
  for (let index = 0; index < 20; index++) {
    if (index > 0) assert.equal(advanceSessionPrompt(session, 20, index * 60000 - 1), session);
    session = advanceSessionPrompt(session, 20, index * 60000);
    assert.equal(session.promptIndex, index);
  }
  assert.equal(advanceSessionPrompt(session, 20, 2000000), session);
});

test("expanded manual prompts preserve independent mode, mute and captions for every output combination", () => {
  for (const muted of [false, true]) for (const showCaptions of [false, true]) {
    const session = createSession("outputs", "read", "medium", null, 0,
      { ...requestSettings, muted, showCaptions });
    const first = advanceSessionPrompt(session, 20, 1000, true);
    const changed = updateSessionSettings(first, { muted: !muted }, 2000);
    assert.equal(changed.promptIndex, 0);
    assert.equal(sessionSettings(changed).promptFrequency, "request");
    assert.equal(sessionSettings(changed).showCaptions, showCaptions);
    assert.equal(sessionSettings(changed).muted, !muted);
    assert.equal(advanceSessionPrompt(changed, 20, 200000), changed);
    assert.equal(advanceSessionPrompt(changed, 20, 200000, true).promptIndex, 1);
  }
});

test("legacy request preferences remain request without forcing mute; removed frequency data is discarded", () => {
  for (const speechFrequency of [undefined, "low", "medium", "high"])
    for (const muted of [false, true]) for (const showCaptions of [false, true]) {
      const settings = parseSessionSettings(JSON.stringify({ ...requestSettings, speechFrequency, muted, showCaptions }));
      assert.deepEqual(settings, { ...requestSettings, muted, showCaptions });
      assert.ok(!Object.hasOwn(settings, "speechFrequency"));
      assert.deepEqual(parseSessionSettings(JSON.stringify(settings)), settings);
    }
  assert.deepEqual(parseSessionSettings('{"speechFrequency":"high"}'), DEFAULT_SESSION_SETTINGS);
});

test("manual requests retain the original immediate-advance behavior even near the timer deadline", () => {
  const running = createSession("deadline", "read", "medium", 15, 0, requestSettings);
  const first = advanceSessionPrompt(running, 20, 14900, true);
  const next = advanceSessionPrompt(first, 20, 14900, true);
  assert.equal(first.promptIndex, 0);
  assert.equal(next.promptIndex, 1);
  const completed = advanceSessionPrompt(next, 20, 15000, true);
  assert.equal(completed.status, "completed");
  assert.equal(completed.promptIndex, 1);
});

test("paused requests do nothing; resuming and Continue retain the next expanded cue", () => {
  let session = createSession("continue", "read", "medium", 15, 0, requestSettings);
  session = advanceSessionPrompt(session, 20, 0, true);
  const paused = pauseSession(session, 1000);
  assert.equal(advanceSessionPrompt(paused, 20, 100000, true), paused);
  const resumed = resumeSession(paused, 100000);
  const next = advanceSessionPrompt(resumed, 20, 100000, true);
  assert.equal(next.promptIndex, 1);
  const continued = continueSession(finishSession(next, 114000), 200000);
  assert.equal(continued.status, "running");
  assert.equal(advanceSessionPrompt(continued, 20, 201000), continued);
  assert.equal(advanceSessionPrompt(continued, 20, 201000, true).promptIndex, 2);
});

test("switching prompt modes preserves the current caption and does not reset the twenty-cue sequence", () => {
  const first = advanceSessionPrompt(createSession("modes", "read", "medium", null, 0), 20, 0);
  const requested = updateSessionSettings(first, { promptFrequency: "request" }, 1000);
  assert.equal(advanceSessionPrompt(requested, 20, 100000), requested);
  const second = advanceSessionPrompt(requested, 20, 100000, true);
  const occasional = updateSessionSettings(second, { promptFrequency: "occasional" }, 101000);
  assert.equal(occasional.promptIndex, 1);
  assert.equal(advanceSessionPrompt(occasional, 20, 160999), occasional);
  assert.equal(advanceSessionPrompt(occasional, 20, 161000).promptIndex, 2);
});

test("a stale Infinity deadline from the removed scheduler cannot freeze an already-open session", () => {
  const old = { ...createSession("refresh", "read", "medium", null, 0), promptIndex: 0, nextPromptAt: Infinity };
  const next = advanceSessionPrompt(old, 20, 1000);
  assert.equal(next.promptIndex, 1);
  assert.equal(next.nextPromptAt, 61);
  assert.equal(advanceSessionPrompt(next, 20, 60999), next);
});
