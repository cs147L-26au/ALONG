import assert from "node:assert/strict";
import test from "node:test";
import { accessibleSurfacePlacement, accessibleSurfaceStep, hitsSprite, horizontalSurface, intersectPlaneRay, nearestSurfaceHit, pointOnSurface, worldPoint, type Point3 } from "../src/components/arPlaneGeometry.ts";

const base = {
  type: "plane",
  alignment: "HorizontalUpward",
  position: [2, -1, 3] as Point3,
  rotation: [0, 90, 0] as Point3,
  center: [0.6, 0, -0.1] as Point3,
  width: 0.8,
  height: 0.6,
};

test("plane hits account for both the world transform and the refined extent center", () => {
  const surface = horizontalSurface(base);
  assert.ok(surface);
  const point = worldPoint(surface, [0.6, -0.1]);
  assert.ok(point.every((component, i) => Math.abs(component - [1.9, -1, 2.4][i]) < 1e-6));
  assert.ok(pointOnSurface(surface, point, 0.035));
  assert.equal(pointOnSurface(surface, worldPoint(surface, [0, 0]), 0.035), null);
  assert.equal(pointOnSurface(surface, [point[0], -0.4, point[2]], 0.035), null);
});

test("a drag keeps the original plane and respects the actual polygon instead of its bounding rectangle", () => {
  const surface = horizontalSurface({
    ...base,
    vertices: [[0, 0, 0], [0, 0, 1], [1, 0, 0]],
  });
  assert.ok(surface);
  const [x, y, z] = worldPoint(surface, [0.2, 0.2]);
  assert.ok(pointOnSurface(surface, [x, y + 0.1, z], 0.33));
  assert.ok(pointOnSurface(surface, worldPoint(surface, [0.5, 0.5]), 0.035));
  assert.equal(pointOnSurface(surface, worldPoint(surface, [0.8, 0.8]), 0.33), null);
  assert.equal(pointOnSurface(surface, [NaN, y, z], 0.33), null);
});

test("vertical and downward-facing surfaces and zero-area polygons cannot be selected", () => {
  assert.equal(horizontalSurface({ ...base, alignment: "Vertical" }), null);
  assert.equal(horizontalSurface({ ...base, alignment: "HorizontalDownward" }), null);
  assert.equal(horizontalSurface({ ...base, alignment: "Horizontal", classification: "Ceiling" }), null);
  assert.equal(horizontalSurface({ ...base, vertices: [[0, 0, 0], [0, 0, 1], [0, 0, 2]] }), null);
});

test("a tap selects the nearest detected polygon along the ray, including over a floor", () => {
  const floor = horizontalSurface({
    ...base, position: [0, 0, 0], rotation: [0, 0, 0], center: [0, 0, 0], width: 4, height: 4,
  });
  const table = horizontalSurface({
    ...base, position: [0, 1, 0], rotation: [0, 0, 0], center: [0, 0, 0], width: 1, height: 1,
  });
  assert.ok(floor && table);
  const surfaces = new Map([["floor", floor], ["table", table]]);
  const hit = nearestSurfaceHit(surfaces, [0, 2, 0], [0, -3, 0]);
  assert.equal(hit?.anchorId, "table");
  assert.deepEqual(hit?.feet, [0, 1, 0]);
  assert.equal(nearestSurfaceHit(surfaces, [1.5, 2, 0], [1.5, -3, 0])?.anchorId, "floor");
  assert.equal(nearestSurfaceHit(surfaces, [3, 2, 0], [3, -3, 0]), null);
});

test("a drag ray intersects the frozen placement plane and rejects invalid directions", () => {
  const origin: Point3 = [2, 0.5, 3];
  const normal: Point3 = [0, 1, 0];
  assert.deepEqual(intersectPlaneRay([3, 2, 5], [3, -2, 5], origin, normal), [3, 0.5, 5]);
  assert.equal(intersectPlaneRay([3, 2, 5], [3, 3, 5], origin, normal), null);
  assert.equal(intersectPlaneRay([3, 2, 5], [3, 2, -5], origin, normal), null);
  assert.equal(intersectPlaneRay([3, 2, 5], [3, 1, 5], origin, normal), null);
});

test("grab starts over near artwork or within a centered 44-point target at distance", () => {
  assert.equal(hitsSprite([105, 140], [[80, 105], [120, 175]]), true);
  assert.equal(hitsSprite([105, 95], [[80, 105], [120, 175]]), false);
  assert.equal(hitsSprite([119, 129], [[96, 106], [104, 114]]), true);
  assert.equal(hitsSprite([125, 110], [[96, 106], [104, 114]]), false);
  assert.equal(hitsSprite([0, 0], [[0, 0], [0, 0]]), false);
});

test("screen-reader placement selects the closest valid detected plane in front of the camera", () => {
  const surface = (position: Point3) => {
    const plane = horizontalSurface({ ...base, position, rotation: [0, 0, 0], center: [0, 0, 0] });
    assert.ok(plane);
    return plane;
  };
  const camera: Point3 = [0, 0, 0];
  const forward: Point3 = [0, 0, -1];
  const planes = new Map([
    ["behind", surface([0, -0.2, 0.2])],
    ["farther", surface([0, -1, -2])],
    ["near", surface([0, -0.25, -1])],
  ]);
  const placed = accessibleSurfacePlacement(planes, camera, forward);
  assert.equal(placed?.anchorId, "near");
  assert.deepEqual(placed?.feet, [0, -0.25, -1]);
  assert.equal(accessibleSurfacePlacement(new Map([["behind", planes.get("behind")!]]), camera, forward), null);
});

test("screen-reader movement stays on the detected plane and stops at its boundary", () => {
  const surface = horizontalSurface({ ...base, position: [0, -1, -1], rotation: [0, 0, 0], center: [0, 0, 0] });
  assert.ok(surface);
  const feet: Point3 = [0, -1, -1];
  const camera: Point3 = [0, 0, 0];
  const forward: Point3 = [0, 0, -1];
  assert.deepEqual(accessibleSurfaceStep(surface, feet, forward, "left", camera), [-0.08, -1, -1]);
  assert.deepEqual(accessibleSurfaceStep(surface, feet, forward, "right", camera), [0.08, -1, -1]);
  assert.deepEqual(accessibleSurfaceStep(surface, feet, forward, "closer", camera), [0, -1, -0.92]);
  assert.equal(accessibleSurfaceStep(surface, [0.39, -1, -1], forward, "right", camera), null);
});
