import assert from "node:assert/strict";
import test from "node:test";
import { CompletionSound, type CompletionOutput } from "../src/services/completionSound.ts";
import { createSession, continueSession, finishSession, sessionSettings, stopSession } from "../src/domain/session.ts";
import { initialProfile, recordCompletion } from "../src/domain/profile.ts";

const running = createSession("one", "water", "low", 15, 0);
const end = finishSession(running, 15000);

function fixture(overrides: Partial<CompletionOutput> = {}) {
  const sound = new CompletionSound();
  const events: string[] = [];
  let finished = () => {};
  sound.attach({
    stopSpeech: () => { events.push("stop speech"); },
    prepare: async () => {},
    create: (done) => {
      finished = done;
      return {
        play: () => { events.push("play"); },
        pause: () => { events.push("pause"); },
        remove: () => { events.push("remove"); },
      };
    },
    ...overrides,
  });
  return { sound, events, finishPlayback: () => finished() };
}

test("speech stops before each real expiry and Continue credits the session once", async () => {
  const { sound, events, finishPlayback } = fixture();
  await Promise.all([sound.complete(end, true), sound.complete({ ...end }, true)]);
  finishPlayback();
  await sound.complete(end, true);
  assert.deepEqual(events, ["stop speech", "play", "pause", "remove"]);
  const next = finishSession(continueSession(end, 20000), 80000);
  await sound.complete(next, true);
  assert.deepEqual(events.slice(4), ["stop speech", "play"]);
  const profile = recordCompletion(recordCompletion(initialProfile, end, 15000), next, 80000);
  assert.equal(profile.familiarity, 5);
  assert.equal(profile.completed.length, 1);
});

test("mute and background consume expiry without replay; early/manual and untimed endings stay silent", async () => {
  for (const [muted, foreground] of [[true, true], [false, false]]) {
    const { sound, events } = fixture();
    await sound.complete({ ...end, settings: { ...sessionSettings(end), muted } }, foreground);
    await sound.complete(end, true);
    assert.ok(!events.includes("play"));
  }
  const { sound, events } = fixture();
  for (const session of [running, finishSession(running, 5000), stopSession(running, 5000),
    finishSession(createSession("open", "water", "low", null, 0), 15000)]) {
    await sound.complete(session, true);
  }
  assert.deepEqual(events, []);
});

test("leaving during audio setup cancels pending playback", async () => {
  let ready!: () => void;
  const { sound, events } = fixture({ prepare: () => new Promise(resolve => { ready = resolve; }) });
  const pending = sound.complete(end, true);
  sound.stop();
  ready();
  await pending;
  assert.deepEqual(events, ["stop speech"]);
});

test("leaving during playback releases the player once and consumes late finish callbacks", async () => {
  const { sound, events, finishPlayback } = fixture();
  await sound.complete(end, true);
  sound.stop();
  sound.stop();
  finishPlayback();
  await sound.complete(end, true);
  assert.deepEqual(events, ["stop speech", "play", "pause", "remove"]);
});

test("audio failures are contained and the same expiry cannot retry", async () => {
  for (const failure of ["prepare", "create", "play"]) {
    const events: string[] = [];
    const fail = (stage: string) => {
      events.push(stage);
      if (failure === stage) throw Error(stage);
    };
    const { sound } = fixture({
      prepare: async () => fail("prepare"),
      create: () => {
        fail("create");
        return { play: () => fail("play"), pause: () => {}, remove: () => fail("remove") };
      },
    });
    await sound.complete(end, true);
    await sound.complete(end, true);
    assert.equal(events.filter(event => event === failure).length, 1);
    if (failure === "play") assert.equal(events.at(-1), "remove");
  }
});
