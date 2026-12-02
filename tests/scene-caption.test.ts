import assert from "node:assert/strict";
import test from "node:test";
import { captionWorldPoints, projectCaption, spatialCaptionLayout } from "../src/components/sceneCaptionPosition.ts";

test("the caption bottom has a fixed world gap and a fixed width regardless of viewing distance", () => {
  const head: [number, number, number] = [0.2, 0.25, -1];
  for (const camera of [[0.2, 0.4, -0.5], [0.2, 1.2, 2], [1, 1, 0]] as const) {
    const [same, bottom, edge] = captionWorldPoints(head, [...camera]);
    assert.deepEqual(same, head);
    assert.equal(bottom[0], head[0]);
    assert.equal(bottom[2], head[2]);
    assert.ok(Math.abs(bottom[1] - head[1] - 0.035) < 1e-9);
    assert.ok(Math.abs(Math.hypot(edge[0] - bottom[0], edge[2] - bottom[2]) - 0.17) < 1e-9);
  }
});

test("the caption scales with perspective but keeps its bottom center at the head anchor", () => {
  const near = projectCaption([171, 145], [175, 118], [295, 118]);
  const far = projectCaption([171, 145], [172, 138], [202, 138]);
  assert.ok(near && far);
  assert.equal(near.scale / far.scale, 4);
  const layout = spatialCaptionLayout(near, 300);
  assert.equal(layout.left + layout.width / 2, 171);
  assert.equal(300 - layout.bottom, 118);
});

test("coordinates beyond the camera frame are not clamped back into view", () => {
  const projection = projectCaption([-40, 324], [-40, 315], [-10, 315]);
  assert.ok(projection);
  const layout = spatialCaptionLayout(projection, 300);
  assert.equal(layout.left + layout.width / 2, -40);
  assert.equal(layout.bottom, -15);
  assert.equal(projectCaption([0, 0], [NaN, 4], [5, 4]), null);
});
