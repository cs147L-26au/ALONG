export type Point3 = [number, number, number];
export type Point2 = [number, number];

type PlaneGeometry = {
  type: string;
  alignment?: string;
  classification?: string;
  position: Point3;
  rotation: Point3;
  center?: Point3;
  width?: number;
  height?: number;
  vertices?: Point3[];
};

export type HorizontalSurface = {
  origin: Point3;
  rotation: Point3;
  axes: [Point3, Point3, Point3];
  boundary: Point2[];
};

const isFinitePoint = (point: unknown): point is Point3 =>
  Array.isArray(point) && point.length === 3 && point.every(Number.isFinite);

const dot = (a: Point3, b: Point3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];

export function horizontalSurface(anchor: PlaneGeometry): HorizontalSurface | null {
  if (
    anchor.type !== "plane" ||
    (anchor.alignment !== "Horizontal" && anchor.alignment !== "HorizontalUpward") ||
    anchor.classification === "Ceiling" ||
    !isFinitePoint(anchor.position) ||
    !isFinitePoint(anchor.rotation)
  ) return null;

  const [x, y, z] = anchor.rotation.map(value => value * Math.PI / 180);
  const [cx, cy, cz] = [Math.cos(x), Math.cos(y), Math.cos(z)];
  const [sx, sy, sz] = [Math.sin(x), Math.sin(y), Math.sin(z)];
  // Column axes of Viro's Rx · Ry · Rz Euler transform.
  const axes: HorizontalSurface["axes"] = [
    [cy * cz, sx * sy * cz + cx * sz, -cx * sy * cz + sx * sz],
    [-cy * sz, -sx * sy * sz + cx * cz, cx * sy * sz + sx * cz],
    [sy, -sx * cy, cx * cy],
  ];
  const vertices = anchor.vertices?.filter(isFinitePoint);
  let boundary: Point2[];
  if (vertices && vertices.length >= 3) {
    boundary = vertices.map(([vx, , vz]) => [vx, vz]);
  } else {
    const { center, width, height } = anchor;
    if (!isFinitePoint(center) || width == null || height == null ||
      !Number.isFinite(width) || !Number.isFinite(height) || width <= 0 || height <= 0) {
      return null;
    }
    const [mx, , mz] = center;
    boundary = [
      [mx - width / 2, mz - height / 2],
      [mx + width / 2, mz - height / 2],
      [mx + width / 2, mz + height / 2],
      [mx - width / 2, mz + height / 2],
    ];
  }

  const area = boundary.reduce((sum, [x1, z1], i) => {
    const [x2, z2] = boundary[(i + 1) % boundary.length];
    return sum + x1 * z2 - x2 * z1;
  }, 0);
  if (Math.abs(area) < 0.01) return null;

  return { origin: anchor.position, rotation: anchor.rotation, axes, boundary };
}

export function worldPoint(surface: HorizontalSurface, [x, z]: Point2): Point3 {
  const [right, , forward] = surface.axes;
  return [
    surface.origin[0] + x * right[0] + z * forward[0],
    surface.origin[1] + x * right[1] + z * forward[1],
    surface.origin[2] + x * right[2] + z * forward[2],
  ];
}

export function pointOnSurface(
  surface: HorizontalSurface,
  world: Point3,
  maxHeight: number,
): Point2 | null {
  if (!isFinitePoint(world)) return null;
  const delta: Point3 = [
    world[0] - surface.origin[0],
    world[1] - surface.origin[1],
    world[2] - surface.origin[2],
  ];
  const [right, up, forward] = surface.axes;
  if (Math.abs(dot(delta, up)) > maxHeight) return null;
  const x = dot(delta, right);
  const z = dot(delta, forward);

  let inside = false;
  for (let i = 0, j = surface.boundary.length - 1; i < surface.boundary.length; j = i++) {
    const [xi, zi] = surface.boundary[i];
    const [xj, zj] = surface.boundary[j];
    const dx = xj - xi;
    const dz = zj - zi;
    const lengthSquared = dx * dx + dz * dz;
    if (lengthSquared > 0) {
      const fraction = ((x - xi) * dx + (z - zi) * dz) / lengthSquared;
      if (fraction >= 0 && fraction <= 1 &&
        Math.abs((x - xi) * dz - (z - zi) * dx) / Math.sqrt(lengthSquared) <= 0.002) {
        return [x, z];
      }
    }
    if ((zi > z) !== (zj > z) && x < xi + dx * (z - zi) / dz) inside = !inside;
  }
  return inside ? [x, z] : null;
}

export function intersectPlaneRay(
  from: Point3,
  through: Point3,
  origin: Point3,
  normal: Point3,
): Point3 | null {
  if (!isFinitePoint(from) || !isFinitePoint(through)) return null;
  const direction: Point3 = [
    through[0] - from[0], through[1] - from[1], through[2] - from[2],
  ];
  const length = Math.hypot(...direction);
  if (length < 1e-6) return null;
  const unit: Point3 = [direction[0] / length, direction[1] / length, direction[2] / length];
  const denominator = dot(unit, normal);
  if (Math.abs(denominator) < 1e-4) return null;
  const distance = dot([origin[0] - from[0], origin[1] - from[1], origin[2] - from[2]], normal) / denominator;
  if (!Number.isFinite(distance) || distance < 0 || distance > length) return null;
  return [from[0] + unit[0] * distance, from[1] + unit[1] * distance, from[2] + unit[2] * distance];
}

export function nearestSurfaceHit(
  surfaces: ReadonlyMap<string, HorizontalSurface>,
  from: Point3,
  through: Point3,
) {
  let nearest: { anchorId: string; feet: Point3; normal: Point3; distance: number } | null = null;
  for (const [anchorId, surface] of surfaces) {
    const normal = surface.axes[1];
    const feet = intersectPlaneRay(from, through, surface.origin, normal);
    if (!feet || !pointOnSurface(surface, feet, 0.001)) continue;
    const distance = Math.hypot(feet[0] - from[0], feet[1] - from[1], feet[2] - from[2]);
    if (!nearest || distance < nearest.distance) nearest = { anchorId, feet, normal, distance };
  }
  return nearest;
}

/** Choose the nearest valid plane center in front of the camera. */
export function accessibleSurfacePlacement(
  surfaces: ReadonlyMap<string, HorizontalSurface>,
  camera: Point3,
  forward: Point3,
) {
  let nearest: ReturnType<typeof nearestSurfaceHit> = null;
  for (const [anchorId, surface] of surfaces) {
    const sum = surface.boundary.reduce<Point2>(([x, z], [px, pz]) => [x + px, z + pz], [0, 0]);
    const count = surface.boundary.length;
    const feet = worldPoint(surface, [sum[0] / count, sum[1] / count]);
    const delta: Point3 = [feet[0] - camera[0], feet[1] - camera[1], feet[2] - camera[2]];
    const distance = Math.hypot(...delta);
    if (dot(delta, forward) <= 0.05 || !pointOnSurface(surface, feet, 0.001)) continue;
    if (!nearest || distance < nearest.distance) {
      nearest = { anchorId, feet, normal: surface.axes[1], distance };
    }
  }
  return nearest;
}

export type AccessibleMove = "left" | "right" | "closer" | "farther";

export function accessibleSurfaceStep(
  surface: HorizontalSurface,
  feet: Point3,
  cameraForward: Point3,
  direction: AccessibleMove,
  cameraPosition: Point3,
): Point3 | null {
  const toward: Point3 = [cameraPosition[0] - feet[0], 0, cameraPosition[2] - feet[2]];
  if (Math.hypot(...toward) < 0.001) {
    toward[0] = -cameraForward[0];
    toward[2] = -cameraForward[2];
  }
  const length = Math.hypot(...toward);
  if (!Number.isFinite(length) || length < 0.001) return null;
  const x = toward[0] / length;
  const z = toward[2] / length;
  const offset: Record<AccessibleMove, Point2> = {
    left: [-z, x], right: [z, -x], closer: [x, z], farther: [-x, -z],
  };
  const [dx, dz] = offset[direction];
  const step = 0.08;
  const next = pointOnSurface(surface, [feet[0] + dx * step, feet[1], feet[2] + dz * step], Infinity);
  return next ? worldPoint(surface, next) : null;
}

export function hitsSprite(
  pointer: Point2,
  projectedCorners: readonly Point2[],
  minimumSize = 44,
): boolean {
  if (!projectedCorners.length || projectedCorners.some(point => !point.every(Number.isFinite))) return false;
  const xs = projectedCorners.map(([x]) => x);
  const ys = projectedCorners.map(([, y]) => y);
  const left = Math.min(...xs), right = Math.max(...xs);
  const top = Math.min(...ys), bottom = Math.max(...ys);
  if (left === right && top === bottom) return false;
  return Math.abs(pointer[0] - (left + right) / 2) <= Math.max(right - left, minimumSize) / 2 &&
    Math.abs(pointer[1] - (top + bottom) / 2) <= Math.max(bottom - top, minimumSize) / 2;
}
