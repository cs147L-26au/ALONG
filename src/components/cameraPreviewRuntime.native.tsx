import Constants, { ExecutionEnvironment } from "expo-constants";
import { AppState, NativeModules, Platform, UIManager } from "react-native";
import type {
  CameraRuntimeResult,
} from "./cameraPreviewRuntime";

import { createCompanionCameraView } from "./companionARScene.native";

async function withCheckTimeout<T>(check: Promise<T>): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    return await Promise.race([
      check,
      new Promise<never>((_, reject) => {
        timer = setTimeout(() => reject(new Error("Camera capability check timed out")), 5_000);
      }),
    ]);
  } finally {
    clearTimeout(timer);
  }
}

export async function prepareCamera(
  requestPermission: boolean,
  signal: AbortSignal,
  onPermissionPrompt?: (pending: boolean) => void,
): Promise<CameraRuntimeResult> {
  if (Platform.OS !== "ios" && Platform.OS !== "android") {
    return { kind: "unsupported" };
  }
  if (Constants.executionEnvironment === ExecutionEnvironment.StoreClient) {
    return { kind: "missing" };
  }

  const permissionModule = Platform.OS === "ios"
    ? NativeModules.VRTARUtils
    : NativeModules.VRTARSceneNavigatorModule;
  if (
    typeof permissionModule?.checkPermissions !== "function" ||
    typeof permissionModule?.requestRequiredPermissions !== "function" ||
    !NativeModules.VRTARSceneNavigatorModule ||
    !UIManager.hasViewManagerConfig("VRTARSceneNavigator") ||
    !UIManager.hasViewManagerConfig("VRTARScene")
  ) {
    return { kind: "missing" };
  }

  const viro = await import("@reactvision/react-viro");
  if (signal.aborted) return { kind: "failed" };

  try {
    const support = await withCheckTimeout(viro.isARSupportedOnDevice());
    if (!support.isARSupported) return { kind: "unsupported" };
  } catch (error) {
    if (error instanceof Error && error.message === "UNSUPPORTED") {
      return { kind: "unsupported" };
    }
    if (error instanceof Error && ["TRANSIENT", "UNKNOWN"].includes(error.message)) {
      return { kind: "checking-support" };
    }
    throw error;
  }

  const permission = await withCheckTimeout(viro.checkPermissions(["camera"]));
  if (signal.aborted) return { kind: "failed" };
  if (!permission.camera) {
    if (!requestPermission || AppState.currentState === "background") return { kind: "denied" };
    onPermissionPrompt?.(true);
    try {
      const granted = await viro.requestRequiredPermissions(["camera"]);
      if (!granted.camera) return { kind: "denied" };
    } finally {
      onPermissionPrompt?.(false);
    }
  }

  return { kind: "ready", CameraView: createCompanionCameraView(viro) };
}

export async function readCameraPermission() {
  const viro = await import("@reactvision/react-viro");
  return !!(await withCheckTimeout(viro.checkPermissions(["camera"]))).camera;
}
