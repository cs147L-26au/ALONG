import test from "node:test";
import assert from "node:assert/strict";
import { CompanionCarousel, companionLayers, nearestCompanionPosition, isCompanionSwipe } from "../src/domain/companionCarousel.ts";

function setup(index = 0) {
  const frames: number[] = [];
  const selections: number[] = [];
  const snaps: number[] = [];
  const reads: ((value: number) => void)[] = [];
  const carousel = new CompanionCarousel(index, {
    stop: callback => { if (callback) reads.push(callback); },
    move: value => frames.push(value),
    settle: value => snaps.push(value),
    select: value => selections.push(value),
    dragging: () => {},
  });
  return { carousel, frames, selections, snaps, reads };
}

test("taps, vertical scrolling, diagonal jitter and extra fingers do not claim a companion swipe", () => {
  assert.equal(isCompanionSwipe(2, 1, 1), false);
  assert.equal(isCompanionSwipe(12, 38, 1), false);
  assert.equal(isCompanionSwipe(12, 12, 1), false);
  assert.equal(isCompanionSwipe(-24, 3, 2), false);
  assert.equal(isCompanionSwipe(-24, 3, 1), true);
  assert.equal(isCompanionSwipe(24, 3, 1), true);
});

test("dragging follows the finger without saving a selection on every frame; left release chooses next", () => {
  const { carousel, frames, selections, snaps, reads } = setup();
  carousel.begin(400); reads.shift()!(0);
  carousel.move(-55); carousel.move(-110);
  assert.ok(Math.abs(frames.at(-2)! - 0.25) < 0.000001);
  assert.ok(Math.abs(frames.at(-1)! - 0.5) < 0.000001);
  assert.deepEqual(selections, []);
  carousel.release(-110, -0.1);
  assert.deepEqual(selections, [1]);
  assert.deepEqual(snaps, [1]);
});

test("right swipe wraps from Sleepy to Tabby and left swipe wraps from Tabby to Sleepy", () => {
  const right = setup(); right.carousel.begin(400); right.reads.shift()!(0);
  right.carousel.release(90, 0.1);
  assert.deepEqual(right.selections, [2]); assert.deepEqual(right.snaps, [-1]);
  const left = setup(2); left.carousel.begin(400); left.reads.shift()!(2);
  left.carousel.release(-90, -0.1);
  assert.deepEqual(left.selections, [0]); assert.deepEqual(left.snaps, [3]);
});

test("a small slow drag returns without saving; a short deliberate flick changes companion", () => {
  const slow = setup(); slow.carousel.begin(320); slow.reads.shift()!(0);
  slow.carousel.release(-18, -0.02);
  assert.deepEqual(slow.selections, []); assert.deepEqual(slow.snaps, [0]);
  const fast = setup(); fast.carousel.begin(320); fast.reads.shift()!(0);
  fast.carousel.release(-24, -0.6);
  assert.deepEqual(fast.selections, [1]);
});

test("reversing the drag follows its final direction and a long drag advances only one companion", () => {
  const { carousel, selections, reads } = setup();
  carousel.begin(320); reads.shift()!(0);
  carousel.move(-140); carousel.move(100); carousel.release(100, 0.2);
  assert.deepEqual(selections, [2]);
  carousel.begin(320); reads.shift()!(-1); carousel.release(-3000, -4);
  assert.deepEqual(selections, [2, 0]);
});

test("cancelled gestures snap back without changing the saved companion", () => {
  const { carousel, selections, snaps, reads } = setup(1);
  carousel.begin(400); reads.shift()!(1); carousel.move(-130); carousel.cancel();
  assert.deepEqual(selections, []); assert.deepEqual(snaps, [1]);
});

test("grabbing a settling animation continues from its visible position, not the old target", () => {
  const { carousel, frames, selections, reads } = setup();
  carousel.choose(1); carousel.begin(400);
  carousel.move(44); reads.shift()!(0.4);
  assert.ok(Math.abs(frames.at(-1)! - 0.2) < 0.000001);
  carousel.release(88, 0.1);
  assert.deepEqual(selections, [1, 2]);
});

test("a quick release waits for the native position read, and stale callbacks cannot undo a later tap", () => {
  const { carousel, selections, reads, frames, snaps } = setup();
  carousel.begin(400); carousel.release(-100, -0.3);
  assert.deepEqual(selections, []);
  reads.shift()!(0); assert.deepEqual(selections, [1]);
  carousel.begin(400); carousel.move(-100); carousel.release(-100, -0.3);
  carousel.choose(2);
  const frameCount = frames.length; const snapCount = snaps.length;
  reads.shift()!(1);
  assert.deepEqual(selections, [1, 2]);
  assert.equal(frames.length, frameCount); assert.equal(snaps.length, snapCount);
});

test("rapid arrows use the latest target and external sync or unmount invalidates a pending gesture", () => {
  const { carousel, selections, reads, frames, snaps } = setup();
  carousel.step(1); carousel.step(1); carousel.step(1);
  assert.deepEqual(selections, [1, 2, 0]); assert.deepEqual(snaps, [1, 2, 3]);
  carousel.begin(400); carousel.move(-100); carousel.sync(2); reads.shift()!(3);
  assert.deepEqual(frames, []); assert.deepEqual(selections, [1, 2, 0]);
  carousel.begin(400); carousel.dispose(); reads.shift()!(2);
  assert.deepEqual(frames, []);
});

test("front-to-back order follows visible depth through every crossing, including negative wraps", () => {
  for (const [phase, layers] of [
    [0.25, [3, 2, 1]], [0.75, [2, 3, 1]],
    [1.25, [1, 3, 2]], [1.75, [1, 2, 3]],
    [2.25, [2, 1, 3]], [2.75, [3, 1, 2]],
    [-0.25, [3, 1, 2]], [-0.75, [2, 1, 3]],
    [6.25, [3, 2, 1]],
  ] as const) assert.deepEqual(companionLayers(phase), layers);
});

test("rapid taps settle to the nearest equivalent seat instead of queuing full rotations", () => {
  assert.equal(nearestCompanionPosition(0.1, 3), 0);
  assert.equal(nearestCompanionPosition(0.1, 6), 0);
  assert.equal(nearestCompanionPosition(0.1, 8), -1);
  assert.equal(nearestCompanionPosition(2.9, 0), 3);
  assert.equal(nearestCompanionPosition(-0.9, 2), -1);
});
