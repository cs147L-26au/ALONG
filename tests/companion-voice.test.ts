import assert from "node:assert/strict";
import test, { afterEach } from "node:test";
import {
  CompanionVoiceController,
  VoiceLedger,
  type VoiceSnapshot,
  type VoiceReport,
  type VoiceEvent,
} from "../src/services/companionVoice.ts";
import {
  createSession,
  advanceSessionPrompt,
  settleSessionPrompt,
} from "../src/domain/session.ts";
const controllers: CompanionVoiceController[] = [];
afterEach(() => {
  for (const controller of controllers.splice(0)) controller.dispose();
});
const cue = (overrides: Partial<VoiceSnapshot> = {}): VoiceSnapshot => ({
  sessionId: "s",
  cueKey: "s:sleepy:water:0",
  source: 1,
  active: true,
  running: true,
  muted: false,
  blocked: false,
  ...overrides,
});

test("setup failure before the first cue stays attributable to each delivered cue until retry", () => {
  const { controller, reports, handles } = fixture();
  controller.setReady(false);
  controller.setupFailed();
  controller.update(cue());
  assert.equal(reports.at(-1)?.state, "error");
  assert.equal(reports.at(-1)?.cueKey, "s:sleepy:water:0");
  controller.update(cue({ cueKey: "s:sleepy:water:1", source: 2 }));
  assert.equal(reports.at(-1)?.state, "error");
  assert.equal(reports.at(-1)?.cueKey, "s:sleepy:water:1");
  controller.setReady(true); controller.retry();
  assert.equal(handles.length, 1);
  assert.equal(reports.at(-1)?.state, "playing");
  assert.equal(reports.at(-1)?.cueKey, "s:sleepy:water:1");
});

test("a cue that no longer fits after audio setup waits is skipped before any player starts", () => {
  const { controller, reports, handles } = fixture();
  controller.setReady(false);
  let fits = true;
  controller.update(cue({ canStart: () => fits }));
  fits = false;
  controller.setReady(true);
  assert.equal(handles.length, 0);
  assert.equal(reports.at(-1)?.state, "skipped");
  assert.equal(reports.at(-1)?.cueKey, "s:sleepy:water:0");
});
function fixture(ledger = new VoiceLedger(), onReport: (report: VoiceReport) => void = () => {}) {
  const reports: VoiceReport[] = [];
  const handles: {
    source: number;
    plays: number;
    pauses: number;
    removed: boolean;
    canStart?: () => boolean;
    notify: (event: VoiceEvent) => void;
  }[] = [];
  let fail = false;
  let autoPlay = true;
  const controller = new CompanionVoiceController(
    {
      create(source, notify, options) {
        if (fail) throw Error("load failure");
        const entry = { source, plays: 0, pauses: 0, removed: false, notify, canStart: options?.canStart };
        handles.push(entry);
        return {
          play() {
            entry.plays++;
            notify(autoPlay ? { playing: true } : { playing: false, loaded: false, currentTime: 0 });
          },
          pause() {
            entry.pauses++;
            notify({ playing: false });
          },
          remove() {
            entry.removed = true;
          },
        };
      },
    },
    ledger,
    (report) => { reports.push(report); onReport(report); },
  );
  controllers.push(controller);
  controller.setReady(true);
  return {
    controller,
    reports,
    handles,
    setAutoPlay: (value: boolean) => { autoPlay = value; },
    setFailure: (value: boolean) => {
      fail = value;
    },
  };
}
test("one cue plays once across rerenders and ends without replay", () => {
  const { controller, handles, reports } = fixture();
  controller.update(cue());
  for (let i = 0; i < 20; i++) controller.update({ ...cue() });
  assert.equal(handles.length, 1);
  assert.equal(handles[0].plays, 1);
  handles[0].notify({ finished: true });
  controller.update(cue());
  assert.equal(handles[0].plays, 1);
  assert.equal(reports.at(-1)?.state, "finished");
});
test("pause and resume use the same player and position without reloading the clip", () => {
  const { controller, handles } = fixture();
  controller.update(cue());
  controller.update(cue({ running: false }));
  assert.equal(handles[0].pauses, 1);
  assert.equal(handles[0].removed, false);
  controller.update(cue());
  assert.equal(handles.length, 1);
  assert.equal(handles[0].plays, 2);
});
test("muted cues are consumed and unmuting does not replay them", () => {
  const { controller, handles } = fixture();
  controller.update(cue({ muted: true }));
  controller.update(cue());
  assert.equal(handles.length, 0);
  controller.update(
    cue({ cueKey: "s:sleepy:water:1", source: 2, muted: true }),
  );
  controller.update(cue({ cueKey: "s:sleepy:water:1", source: 2 }));
  assert.equal(handles.length, 0);
  controller.update(cue({ cueKey: "s:sleepy:water:2", source: 3 }));
  assert.equal(handles.length, 1);
  assert.equal(handles[0].source, 3);
});
test("muting interrupts current audio and unmuting waits for the next cue", () => {
  const { controller, handles } = fixture();
  controller.update(cue());
  controller.update(cue({ muted: true }));
  assert.equal(handles[0].removed, true);
  controller.update(cue());
  assert.equal(handles.length, 1);
  controller.update(cue({ cueKey: "s:sleepy:water:1", source: 2 }));
  assert.equal(handles.length, 2);
});
test("background blocking pauses playback and mode initialization cannot play a blocked cue", () => {
  const { controller, handles } = fixture();
  controller.update(cue());
  controller.update(cue({ blocked: true }));
  assert.equal(handles[0].pauses, 1);
  controller.update(cue({ blocked: true }));
  assert.equal(handles[0].plays, 1);
  controller.update(cue({ blocked: false, running: false }));
  assert.equal(handles[0].plays, 1);
  controller.update(cue());
  assert.equal(handles[0].plays, 2);
  const pending = fixture();
  pending.controller.setReady(false);
  pending.controller.update(cue({ blocked: true }));
  pending.controller.setReady(true);
  assert.equal(pending.handles.length, 0);
});
test("finished sessions stop audio and Continue with the same cue does not replay across screens", () => {
  const ledger = new VoiceLedger();
  const first = fixture(ledger);
  first.controller.update(cue());
  first.controller.update(cue({ active: false, running: false }));
  assert.equal(first.handles[0].removed, true);
  first.controller.dispose();
  const continued = fixture(ledger);
  continued.controller.update(cue());
  assert.equal(continued.handles.length, 0);
  continued.controller.update(cue({ cueKey: "s:sleepy:water:1", source: 2 }));
  assert.equal(continued.handles.length, 1);
});
test("late callbacks from replaced audio cannot stop or fail the newer clip", () => {
  const { controller, handles, reports } = fixture();
  controller.update(cue());
  controller.update(cue({ cueKey: "s:rabbit:water:1", source: 2 }));
  assert.equal(handles[0].removed, true);
  handles[0].notify({ finished: true });
  handles[0].notify({ error: "late failure" });
  assert.equal(handles[1].removed, false);
  assert.equal(reports.at(-1)?.state, "playing");
});
test("load failure is recoverable only through explicit retry and a new cue can still play", () => {
  const f = fixture();
  f.setFailure(true);
  f.controller.update(cue());
  assert.equal(f.reports.at(-1)?.state, "error");
  f.setFailure(false);
  f.controller.update(cue());
  assert.equal(f.handles.length, 0);
  f.controller.retry();
  assert.equal(f.handles.length, 1);
  assert.equal(f.reports.at(-1)?.state, "playing");
  f.handles[0].notify({ error: "decode failure" });
  assert.equal(f.handles[0].removed, true);
  assert.equal(f.reports.at(-1)?.state, "error");
  f.controller.update(cue({ cueKey: "s:sleepy:water:1", source: 2 }));
  assert.equal(f.handles.length, 2);
});
test("retry while paused is deferred until explicitly retried during running", () => {
  const f = fixture();
  f.setFailure(true);
  f.controller.update(cue());
  f.controller.update(cue({ running: false }));
  f.setFailure(false);
  f.controller.retry();
  assert.equal(f.handles.length, 0);
  f.controller.update(cue());
  assert.equal(f.handles.length, 0);
  f.controller.retry();
  assert.equal(f.handles.length, 1);
});
test("disposed or ended sessions cannot be revived by delayed initialization", () => {
  const f = fixture();
  f.controller.setReady(false);
  f.controller.update(cue());
  f.controller.update(cue({ active: false, running: false }));
  f.controller.setReady(true);
  assert.equal(f.handles.length, 0);
  f.controller.dispose();
  f.controller.update(
    cue({ sessionId: "next", cueKey: "next:sleepy:water:0" }),
  );
  f.controller.setReady(true);
  assert.equal(f.handles.length, 0);
});
test("unmount removes the player and ignores subsequent callbacks", () => {
  const { controller, handles, reports } = fixture();
  controller.update(cue());
  controller.dispose();
  const count = reports.length;
  assert.equal(handles[0].removed, true);
  handles[0].notify({ playing: true });
  handles[0].notify({ error: "late" });
  assert.equal(reports.length, count);
});
test("a new session can play the same activity while a missing voice leaves the session usable", () => {
  const { controller, handles, reports } = fixture();
  controller.update(cue({ source: undefined }));
  assert.equal(handles.length, 0);
  assert.equal(reports.at(-1)?.error, null);
  controller.update(cue({ sessionId: "next", cueKey: "next:sleepy:water:0" }));
  assert.equal(handles.length, 1);
  controller.update(
    cue({ sessionId: "another", cueKey: "another:sleepy:water:0" }),
  );
  assert.equal(handles.length, 2);
  assert.equal(handles[0].removed, true);
});

test("headphone route loss stops the stalled player before fallback and ignores its late finish", (t) => {
  t.mock.timers.enable({ apis: ["setTimeout"] });
  const { controller, handles, reports } = fixture();
  controller.update(cue());
  handles[0].notify({ playing: true, currentTime: 0.5, duration: 3 });
  handles[0].notify({ playing: false, currentTime: 0.5, loaded: true });
  t.mock.timers.tick(7999);
  assert.equal(reports.at(-1)?.state, "playing");
  t.mock.timers.tick(1);
  assert.equal(reports.at(-1)?.state, "error");
  assert.equal(handles[0].removed, true);
  handles[0].notify({ finished: true });
  assert.equal(reports.at(-1)?.state, "error");
  controller.update(cue({ cueKey: "s:sleepy:water:1", source: 2 }));
  assert.equal(handles.length, 2);
  assert.equal(reports.at(-1)?.state, "playing");
});

test("advancing playback keeps long clips alive but repeated playing status cannot mask a stall", (t) => {
  t.mock.timers.enable({ apis: ["setTimeout"] });
  const { controller, handles, reports } = fixture();
  controller.update(cue());
  for (let position = 1; position <= 12; position++) {
    t.mock.timers.tick(1000);
    handles[0].notify({ playing: true, currentTime: position, duration: 20 });
  }
  assert.equal(handles[0].removed, false);
  for (let second = 1; second < 8; second++) {
    t.mock.timers.tick(1000);
    handles[0].notify({ playing: true, currentTime: 12 });
  }
  assert.equal(reports.at(-1)?.state, "playing");
  t.mock.timers.tick(1000);
  assert.equal(reports.at(-1)?.state, "error");
});

test("audio mode initialization has a bounded startup wait and can retry after recovery", (t) => {
  t.mock.timers.enable({ apis: ["setTimeout"] });
  const { controller, handles, reports } = fixture();
  controller.setReady(false);
  controller.update(cue());
  t.mock.timers.tick(14999);
  assert.equal(reports.at(-1)?.state, "waiting");
  assert.equal(handles.length, 0);
  t.mock.timers.tick(1);
  assert.equal(reports.at(-1)?.state, "error");
  controller.setReady(true);
  assert.equal(handles.length, 0);
  controller.retry();
  assert.equal(handles.length, 1);
});

test("initial false and buffering statuses neither fail early nor extend startup forever", (t) => {
  t.mock.timers.enable({ apis: ["setTimeout"] });
  const { controller, handles, reports, setAutoPlay } = fixture();
  setAutoPlay(false);
  controller.update(cue());
  for (let second = 1; second < 15; second++) {
    t.mock.timers.tick(1000);
    handles[0].notify({ playing: false, loaded: false, buffering: true, currentTime: 0 });
  }
  assert.equal(reports.at(-1)?.state, "waiting");
  assert.equal(handles[0].removed, false);
  t.mock.timers.tick(1000);
  assert.equal(reports.at(-1)?.state, "error");
  assert.equal(handles[0].removed, true);
});

test("native loading can decline a now-too-long cue and cancel its startup watchdog", (t) => {
  t.mock.timers.enable({ apis: ["setTimeout"] });
  const { controller, handles, reports, setAutoPlay } = fixture();
  setAutoPlay(false);
  let fits = true;
  controller.update(cue({ canStart: () => fits }));
  fits = false;
  assert.equal(handles[0].canStart?.(), false);
  handles[0].notify({ loaded: true, skipped: true });
  assert.equal(reports.at(-1)?.state, "skipped");
  assert.equal(handles[0].removed, true);
  handles[0].notify({ playing: true, currentTime: 1 });
  t.mock.timers.tick(30000);
  assert.equal(reports.at(-1)?.state, "skipped");
});

test("route-loss fallback releases the real prompt scheduler only after stopping old audio", (t) => {
  t.mock.timers.enable({ apis: ["setTimeout"] });
  let now = 4000;
  let session = advanceSessionPrompt(
    createSession("s", "water", "low", null, 0), 20, now,
    { cueDurationSeconds: 3, waitForVoice: true },
  );
  const f = fixture(new VoiceLedger(), report => {
    if (report.state !== "error") return;
    assert.equal(f.handles[0].removed, true);
    session = settleSessionPrompt(session, "s", 0, now, "fallback");
  });
  f.controller.update(cue());
  f.handles[0].notify({ playing: false, currentTime: 0 });
  now = 12000;
  t.mock.timers.tick(8000);
  assert.equal(session.pendingVoicePrompt, null);
  assert.equal(session.nextPromptAt, 27);
  assert.equal(advanceSessionPrompt(session, 20, 26999), session);
  const next = advanceSessionPrompt(session, 20, 27000);
  assert.equal(next.promptIndex, 1);
  f.handles[0].notify({ finished: true });
  assert.equal(session.nextPromptAt, 27);
});

test("a normal finish following a false playing status cancels the pending watchdog", (t) => {
  t.mock.timers.enable({ apis: ["setTimeout"] });
  const { controller, handles, reports } = fixture();
  controller.update(cue());
  handles[0].notify({ playing: true, currentTime: 2.9, duration: 3 });
  handles[0].notify({ playing: false, currentTime: 3, duration: 3 });
  t.mock.timers.tick(100);
  handles[0].notify({ finished: true });
  t.mock.timers.tick(30000);
  assert.equal(reports.at(-1)?.state, "finished");
  assert.equal(reports.some(report => report.state === "error"), false);
});

test("user pause and background blocking suspend watchdog time until playback resumes", (t) => {
  t.mock.timers.enable({ apis: ["setTimeout"] });
  for (const interruption of [{ running: false }, { blocked: true }]) {
    const { controller, handles, reports } = fixture();
    controller.update(cue());
    t.mock.timers.tick(4000);
    controller.update(cue(interruption));
    t.mock.timers.tick(30000);
    assert.equal(reports.at(-1)?.state, "paused");
    assert.equal(handles[0].removed, false);
    controller.update(cue());
    t.mock.timers.tick(7999);
    assert.equal(reports.at(-1)?.state, "playing");
    t.mock.timers.tick(1);
    assert.equal(reports.at(-1)?.state, "error");
    controller.dispose();
  }
});

test("mute, session end and disposal cancel stalled playback timers", (t) => {
  t.mock.timers.enable({ apis: ["setTimeout"] });
  for (const interruption of [{ muted: true }, { active: false, running: false }]) {
    const { controller, handles, reports } = fixture();
    controller.update(cue());
    controller.update(cue(interruption));
    const count = reports.length;
    t.mock.timers.tick(30000);
    assert.equal(reports.length, count);
    assert.equal(handles[0].removed, true);
  }
  const { controller, handles, reports } = fixture();
  controller.update(cue());
  controller.dispose();
  const count = reports.length;
  t.mock.timers.tick(30000);
  assert.equal(reports.length, count);
  assert.equal(handles[0].removed, true);
});
