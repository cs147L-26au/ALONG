import type { ComponentType, RefObject } from "react";
import type { AccessibleMove } from "./arPlaneGeometry";
import type { CaptionProjection } from "./sceneCaptionPosition";
import type { CompanionId } from "../theme/assets";

export type CameraTracking = "waiting" | "unavailable" | "limited" | "normal";

export type PlacementStatus = "scanning" | "select" | "placed" | "surface-lost" | "image-failed";

export type AccessibleCameraAction = "place" | AccessibleMove;
export type AccessibleCameraCommand = (action: AccessibleCameraAction) => string;

export type CameraViewProps = {
  source: number;
  interactive: boolean;
  accessibleCommand: RefObject<AccessibleCameraCommand | null>;
  onCaptionProjection?: (projection: CaptionProjection | null) => void;
  companion: CompanionId;
  placeAgain: number;
  rescan: number;
  onPlacement: (state: PlacementStatus) => void;
  onTracking: (state: CameraTracking, reason: number) => void;
};

export type CameraRuntimeResult =
  | { kind: "ready"; CameraView: ComponentType<CameraViewProps> }
  | { kind: "unsupported" | "missing" | "checking-support" | "denied" | "failed" };

// Match the native file's .tsx extension: Metro checks .ts before .tsx.
// Web never evaluates Viro's native views or requests browser camera access.
export async function prepareCamera(
  _requestPermission: boolean,
  _signal: AbortSignal,
  _onPermissionPrompt?: (pending: boolean) => void,
): Promise<CameraRuntimeResult> {
  return { kind: "unsupported" };
}

export async function readCameraPermission() { return false; }
