import assert from "node:assert/strict";
import test from "node:test";
import {
  CompanionVoiceController,
  VoiceLedger,
  type VoiceSnapshot,
  type VoiceReport,
  type VoiceEvent,
} from "../src/services/companionVoice.ts";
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
function fixture(ledger = new VoiceLedger()) {
  const reports: VoiceReport[] = [];
  const handles: {
    source: number;
    plays: number;
    pauses: number;
    removed: boolean;
    notify: (event: VoiceEvent) => void;
  }[] = [];
  let fail = false;
  const controller = new CompanionVoiceController(
    {
      create(source, notify) {
        if (fail) throw Error("load failure");
        const entry = { source, plays: 0, pauses: 0, removed: false, notify };
        handles.push(entry);
        return {
          play() {
            entry.plays++;
            notify({ playing: true });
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
    (report) => reports.push(report),
  );
  controller.setReady(true);
  return {
    controller,
    reports,
    handles,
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
