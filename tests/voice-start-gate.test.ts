import test from "node:test";
import assert from "node:assert/strict";
import { VoiceStartGate } from "../src/services/voiceStartGate.ts";
import type { VoiceEvent } from "../src/services/companionVoice.ts";

function fixture() {
  let loaded = false, fits = true, plays = 0, removed = 0;
  const events: VoiceEvent[] = [];
  const gate = new VoiceStartGate({
    isLoaded: () => loaded,
    play: () => { plays++; },
    pause: () => {},
    remove: () => { removed++; },
  }, event => events.push(event), () => fits);
  return { gate, events, setLoaded: () => { loaded = true; },
    noLongerFits: () => { fits = false; }, plays: () => plays, removed: () => removed };
}

test("a downloaded voice starts once when ready, not on each loaded status", () => {
  const f = fixture(); f.gate.play(); assert.equal(f.plays(), 0);
  f.setLoaded(); f.gate.loaded(); f.gate.loaded();
  assert.equal(f.plays(), 1);
});
test("late loading rechecks the remaining activity time before starting", () => {
  const f = fixture(); f.gate.play(); f.noLongerFits(); f.setLoaded(); f.gate.loaded();
  assert.equal(f.plays(), 0); assert.deepEqual(f.events, [{ skipped: true }]);
});
test("pause or removal while loading prevents a late unexpected voice", () => {
  const f = fixture(); f.gate.play(); f.gate.pause(); f.setLoaded(); f.gate.loaded();
  assert.equal(f.plays(), 0);
  f.gate.remove(); f.gate.play(); f.gate.loaded();
  assert.equal(f.plays(), 0); assert.equal(f.removed(), 1);
});
test("resuming an already-started clip does not require the full clip duration again", () => {
  const f = fixture(); f.setLoaded(); f.gate.play(); f.gate.pause(); f.noLongerFits();
  f.gate.play(); assert.equal(f.plays(), 2); assert.deepEqual(f.events, []);
});
