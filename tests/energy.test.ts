import assert from "node:assert/strict";
import test from "node:test";
import {
  energyPositionAt,
  snapEnergy,
  clampEnergyPosition,
} from "../src/domain/energy.ts";
test("paw drag positions stay continuous between the three energy stops", () => {
  assert.equal(energyPositionAt(24, 318), 0);
  assert.equal(energyPositionAt(159, 318), 1);
  assert.equal(energyPositionAt(294, 318), 2);
  assert.equal(energyPositionAt(91.5, 318), 0.5);
  assert.equal(energyPositionAt(226.5, 318), 1.5);
  const between = energyPositionAt(100, 318);
  assert.ok(between > 0.5 && between < 1);
  assert.equal(snapEnergy(between), 1);
});
test("release and accessible steps snap and clamp without an out-of-range level", () => {
  for (const [value, expected] of [
    [-0.5, 0],
    [0.49, 0],
    [0.5, 1],
    [1.49, 1],
    [1.5, 2],
    [3, 2],
  ])
    assert.equal(snapEnergy(value), expected);
  assert.equal(energyPositionAt(-10, 318), 0);
  assert.equal(energyPositionAt(500, 318), 2);
  assert.equal(energyPositionAt(50, 0), 0);
  assert.equal(clampEnergyPosition(NaN), 0);
});
