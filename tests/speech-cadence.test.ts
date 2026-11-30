import assert from "node:assert/strict";
import test from "node:test";
import * as domain from "../src/domain/session.ts";

const reading = { cueDurationSeconds: 5, waitForVoice: false };
const voiced = { cueDurationSeconds: 5, waitForVoice: true };
function session(speechFrequency: "low" | "medium" | "high" = "medium", seconds: number | null = null) {
  return domain.createSession("speech", "water", "low", seconds, 0, {
    ...domain.DEFAULT_SESSION_SETTINGS,
    speechFrequency,
  });
}

test("the opening line waits four active seconds, including across a pause", () => {
  const fresh = session();
  assert.equal(domain.advanceSessionPrompt(fresh, 20, 3999, reading), fresh);
  const paused = domain.pauseSession(fresh, 2000);
  const resumed = domain.resumeSession(paused, 100000);
  assert.equal(domain.advanceSessionPrompt(resumed, 20, 101999, reading), resumed);
  assert.equal(domain.advanceSessionPrompt(resumed, 20, 102000, reading).promptIndex, 0);
});

test("each automatic frequency leaves the specified silence after measured reading time", () => {
  const starts = {
    low: [4, 69, 134, 199, 264, 329],
    medium: [4, 24, 47, 74, 95, 115],
    high: [4, 17, 32, 49, 63, 76],
  } as const;
  for (const frequency of ["low", "medium", "high"] as const) {
    let current = session(frequency);
    for (const [index, start] of starts[frequency].entries()) {
      assert.equal(domain.advanceSessionPrompt(current, 20, start * 1000 - 1, reading), current);
      current = domain.advanceSessionPrompt(current, 20, start * 1000, reading);
      assert.equal(current.promptIndex, index);
    }
  }
});

test("a real voice blocks progression until its actual finish and stale acknowledgements do nothing", () => {
  const playing = domain.advanceSessionPrompt(session(), 20, 4000, voiced);
  assert.equal(domain.advanceSessionPrompt(playing, 20, 60000, voiced), playing);
  assert.equal(domain.settleSessionPrompt(playing, "other", 0, 12000), playing);
  assert.equal(domain.settleSessionPrompt(playing, "speech", 1, 12000), playing);
  const finished = domain.settleSessionPrompt(playing, "speech", 0, 12000);
  assert.equal(domain.settleSessionPrompt(finished, "speech", 0, 13000), finished);
  assert.equal(domain.advanceSessionPrompt(finished, 20, 26999, voiced), finished);
  assert.equal(domain.advanceSessionPrompt(finished, 20, 27000, voiced).promptIndex, 1);
});

test("voice failure or mute fallback retains the current line's measured reading space", () => {
  const playing = domain.advanceSessionPrompt(session(), 20, 4000, voiced);
  const fallback = domain.settleSessionPrompt(playing, "speech", 0, 5000, "fallback");
  assert.equal(domain.advanceSessionPrompt(fallback, 20, 23999, reading), fallback);
  assert.equal(domain.advanceSessionPrompt(fallback, 20, 24000, reading).promptIndex, 1);
  const delayedFailure = domain.settleSessionPrompt(playing, "speech", 0, 30000, "fallback");
  assert.equal(domain.advanceSessionPrompt(delayedFailure, 20, 44999, reading), delayedFailure);
  assert.equal(domain.advanceSessionPrompt(delayedFailure, 20, 45000, reading).promptIndex, 1);
});

test("frequency changes let the current voice finish, then apply the new silence", () => {
  const playing = domain.advanceSessionPrompt(session("low"), 20, 4000, voiced);
  const faster = domain.updateSessionSettings(playing, { speechFrequency: "high" }, 5000);
  assert.equal(faster.promptIndex, 0);
  assert.equal(domain.advanceSessionPrompt(faster, 20, 20000, voiced), faster);
  const finished = domain.settleSessionPrompt(faster, "speech", 0, 21000);
  assert.equal(domain.advanceSessionPrompt(finished, 20, 28999, voiced), finished);
  assert.equal(domain.advanceSessionPrompt(finished, 20, 29000, voiced).promptIndex, 1);
});

test("frequency changes during silence are based on the previous end and never replay a backlog", () => {
  const first = domain.advanceSessionPrompt(session("low"), 20, 4000, reading);
  const faster = domain.updateSessionSettings(first, { speechFrequency: "high" }, 50000);
  const next = domain.advanceSessionPrompt(faster, 20, 50000, reading);
  assert.equal(next.promptIndex, 1);
  assert.equal(domain.advanceSessionPrompt(next, 20, 50000, reading), next);
  assert.equal(domain.advanceSessionPrompt(next, 20, 64999, reading), next);
  assert.equal(domain.advanceSessionPrompt(next, 20, 65000, reading).promptIndex, 2);
});

test("paused reading and silence consume no wall-clock time", () => {
  const first = domain.advanceSessionPrompt(session(), 20, 4000, reading);
  const paused = domain.pauseSession(first, 6000);
  const resumed = domain.resumeSession(paused, 100000);
  assert.equal(domain.advanceSessionPrompt(resumed, 20, 117999, reading), resumed);
  assert.equal(domain.advanceSessionPrompt(resumed, 20, 118000, reading).promptIndex, 1);
});

test("a line only starts if its complete duration plus the end margin fits", () => {
  const timed = session("high", 15);
  assert.equal(domain.advanceSessionPrompt(timed, 20, 9751, reading), timed);
  assert.equal(domain.advanceSessionPrompt(timed, 20, 9750, reading).promptIndex, 0);
  const expired = domain.advanceSessionPrompt(timed, 20, 15000, reading);
  assert.equal(expired.status, "completed");
  assert.equal(expired.promptIndex, -1);
});

test("twenty delivered cues exhaust without looping or preventing activity time", () => {
  let current = session("high");
  for (let index = 0; index < 20; index++) {
    current = domain.advanceSessionPrompt(current, 20, 4000 + index * 100000, reading);
    assert.equal(current.promptIndex, index);
  }
  assert.equal(domain.advanceSessionPrompt(current, 20, 3000000, reading), current);
  assert.equal(current.status, "running");
});

test("ending an unfinished voice and continuing never replays or deadlocks that cue", () => {
  const playing = domain.advanceSessionPrompt(session("high", 15), 20, 4000, voiced);
  const ended = domain.finishSession(playing, 15000);
  assert.equal(domain.settleSessionPrompt(ended, "speech", 0, 16000), ended);
  const continued = domain.continueSession(ended, 100000);
  assert.equal(continued.promptIndex, 0);
  assert.equal(domain.advanceSessionPrompt(continued, 20, 107999, voiced), continued);
  assert.equal(domain.advanceSessionPrompt(continued, 20, 108000, voiced).promptIndex, 1);
});

test("old request and quiet settings migrate without suddenly restoring speech", () => {
  const request = domain.parseSessionSettings('{"promptFrequency":"request","muted":false,"showCaptions":true}');
  assert.deepEqual(request, { ...domain.DEFAULT_SESSION_SETTINGS, muted: true });
  const quiet = domain.parseSessionSettings('{"promptFrequency":"quiet","muted":false,"showCaptions":true}');
  assert.deepEqual(quiet, { ...domain.DEFAULT_SESSION_SETTINGS, muted: true, showCaptions: false });
  const explicit = domain.parseSessionSettings('{"promptFrequency":"request","speechFrequency":"high","showCaptions":false}');
  assert.deepEqual(explicit, { ...domain.DEFAULT_SESSION_SETTINGS, speechFrequency: "high", muted: true, showCaptions: false });
  assert.deepEqual(domain.parseSessionSettings(JSON.stringify(explicit)), explicit);
});

test("bad durations cannot create an infinite wait or let an unknown length run past expiry", () => {
  for (const cueDurationSeconds of [NaN, Infinity, -1, 0]) {
    const fresh = session("medium", 15);
    assert.equal(domain.advanceSessionPrompt(fresh, 20, 12251, { cueDurationSeconds }), fresh);
    const first = domain.advanceSessionPrompt(fresh, 20, 4000, { cueDurationSeconds });
    assert.equal(first.promptIndex, 0);
    assert.equal(first.nextPromptAt, 21.5);
  }
});

test("retrying a failed cue waits for that replay to finish before scheduling another cue", () => {
  const playing = domain.advanceSessionPrompt(session(), 20, 4000, voiced);
  const fallback = domain.settleSessionPrompt(playing, "speech", 0, 5000, "fallback");
  const retry = domain.resumeSessionPromptVoice(fallback, "speech", 0, 20000, 5);
  assert.notEqual(retry, fallback);
  assert.equal(retry.promptIndex, 0);
  assert.equal(domain.resumeSessionPromptVoice(retry, "speech", 0, 20500, 5), retry);
  assert.equal(domain.advanceSessionPrompt(retry, 20, 60000, voiced), retry);
  const finished = domain.settleSessionPrompt(retry, "speech", 0, 30000);
  assert.equal(domain.advanceSessionPrompt(finished, 20, 44999, voiced), finished);
  assert.equal(domain.advanceSessionPrompt(finished, 20, 45000, voiced).promptIndex, 1);
});

test("retry rearming rejects stale cues, muted or paused sessions and clips that cannot finish", () => {
  const playing = domain.advanceSessionPrompt(session("medium", 30), 20, 4000, voiced);
  const fallback = domain.settleSessionPrompt(playing, "speech", 0, 5000, "fallback");
  assert.equal(domain.resumeSessionPromptVoice(fallback, "stale", 0, 6000, 5), fallback);
  assert.equal(domain.resumeSessionPromptVoice(fallback, "speech", 1, 6000, 5), fallback);
  assert.equal(domain.resumeSessionPromptVoice(fallback, "speech", 0, 24751, 5), fallback);
  assert.notEqual(domain.resumeSessionPromptVoice(fallback, "speech", 0, 24750, 5), fallback);
  const paused = domain.pauseSession(fallback, 6000);
  assert.equal(domain.resumeSessionPromptVoice(paused, "speech", 0, 10000, 5), paused);
  const muted = domain.updateSessionSettings(fallback, { muted: true }, 6000);
  assert.equal(domain.resumeSessionPromptVoice(muted, "speech", 0, 10000, 5), muted);
  const ended = domain.finishSession(fallback, 30000);
  assert.equal(domain.resumeSessionPromptVoice(ended, "speech", 0, 30000, 5), ended);
  assert.equal(domain.resumeSessionPromptVoice(playing, "speech", 0, 5000, 5), playing);
});
