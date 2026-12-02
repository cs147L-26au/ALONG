import type { Point2, Point3 } from "./arPlaneGeometry.ts";

export const CAPTION_BASE_WIDTH = 280;
const CAPTION_WORLD_WIDTH = 0.34;
const CAPTION_WORLD_GAP = 0.035;

export type CaptionProjection = { x: number; bottomY: number; scale: number };

export function captionWorldPoints(head: Point3, camera: Point3): [Point3, Point3, Point3] {
  const dx = camera[0] - head[0];
  const dz = camera[2] - head[2];
  const distance = Math.hypot(dx, dz);
  const halfWidth = CAPTION_WORLD_WIDTH / 2;
  const sideX = distance > 0.001 ? dz / distance : 1;
  const sideZ = distance > 0.001 ? -dx / distance : 0;
  const bottomY = head[1] + CAPTION_WORLD_GAP;
  return [
    head,
    [head[0], bottomY, head[2]],
    [head[0] + sideX * halfWidth, bottomY, head[2] + sideZ * halfWidth],
  ];
}

export function projectCaption(head: Point2, bottom: Point2, edge: Point2): CaptionProjection | null {
  if (![...head, ...bottom, ...edge].every(Number.isFinite)) return null;
  const scale = 2 * Math.hypot(edge[0] - bottom[0], edge[1] - bottom[1]) / CAPTION_BASE_WIDTH;
  return scale > 0 ? { x: head[0], bottomY: bottom[1], scale } : null;
}

export function spatialCaptionLayout(projection: CaptionProjection, frameHeight: number) {
  return {
    width: CAPTION_BASE_WIDTH,
    left: projection.x - CAPTION_BASE_WIDTH / 2,
    bottom: frameHeight - projection.bottomY,
    scale: projection.scale,
  };
}
