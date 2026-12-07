import { useFocusEffect } from "expo-router";
import {
  Component, createContext, useCallback, useContext, useEffect, useLayoutEffect,
  useMemo, useRef, useState, type ComponentRef, type ReactNode,
} from "react";
import {
  Alert, AppState, Image, Linking, Platform, Pressable, ScrollView, StyleSheet,
  Text, View, type LayoutChangeEvent, type StyleProp, type ViewStyle,
} from "react-native";
import { companionAssets, navigationAssets, type CompanionId } from "../theme/assets";
import { useAlong } from "../state/AlongProvider";
import { colors, sceneControlFill } from "../theme/theme";
import { announceAccessibility } from "../hooks/useAccessibilityFocus";
import { prepareCamera, readCameraPermission, type AccessibleCameraAction, type AccessibleCameraCommand, type CameraRuntimeResult, type CameraTracking, type PlacementStatus } from "./cameraPreviewRuntime";
import { AccessibleSceneCaption, SessionCaptionBubble, type SceneCaption } from "./SessionCaptions";
import type { CaptionProjection } from "./sceneCaptionPosition";

type Rect = { x: number; y: number; width: number; height: number };
type Measurable = Pick<ComponentRef<typeof View>, "measureInWindow">;
type Artwork = { companion: CompanionId; source: number };
type SceneSlot = Artwork & {
  token: object;
  radius: number;
  frame: Measurable;
  viewport: Measurable | null;
  overlay?: ReactNode;
  caption?: SceneCaption;
};
type ActiveCamera = Extract<CameraRuntimeResult, { kind: "ready" }>;
type SceneActions = {
  live: boolean;
  checking: boolean;
  visibleToken: object | undefined;
  toggle: () => void;
  register: (slot: SceneSlot) => void;
  unregister: (token: object) => void;
  refresh: () => void;
};

const SceneContext = createContext<SceneActions | null>(null);
const ViewportContext = createContext<{ current: Measurable | null } | null>(null);

export function useLiveScene() {
  const context = useContext(SceneContext);
  if (!context) throw new Error("Live scene provider is missing");
  return context;
}

function measure(view: Measurable) {
  return new Promise<Rect>(resolve => {
    view.measureInWindow((x, y, width, height) => resolve({ x, y, width, height }));
  });
}

function clipFrame(frame: Rect, viewport: Rect): Rect {
  const x = Math.max(frame.x, viewport.x);
  const y = Math.max(frame.y, viewport.y);
  return {
    x, y,
    width: Math.max(0, Math.min(frame.x + frame.width, viewport.x + viewport.width) - x),
    height: Math.max(0, Math.min(frame.y + frame.height, viewport.y + viewport.height) - y),
  };
}

function sameRect(a: Rect, b: Rect) {
  return Math.abs(a.x - b.x) < 0.5 && Math.abs(a.y - b.y) < 0.5 &&
    Math.abs(a.width - b.width) < 0.5 && Math.abs(a.height - b.height) < 0.5;
}

function showCameraError(kind: Exclude<CameraRuntimeResult["kind"], "ready">) {
  const title = "Camera unavailable";
  if (kind === "denied") {
    Alert.alert(title, "Allow camera access in Settings to use AR.", [
      { text: "OK", style: "cancel" },
      { text: "Open Settings", onPress: () => void Linking.openSettings().catch(() => {}) },
    ]);
    return;
  }
  const message = kind === "unsupported" ? "AR camera isn’t available on this device."
    : kind === "missing" ? "This build doesn’t include the AR camera."
      : kind === "checking-support" ? "AR support is still being checked. Try again in a moment."
        : "The AR camera couldn’t start. Try again.";
  if (Platform.OS === "web") window.alert(message);
  else Alert.alert(title, message);
}

class ARBoundary extends Component<{ children: ReactNode; onFailure: () => void }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  componentDidCatch() { this.props.onFailure(); }
  render() { return this.state.failed ? null : this.props.children; }
}

export function LiveSceneProvider({ children }: { children: ReactNode }) {
  const { setSystemCameraPrompt } = useAlong();
  const root = useRef<ComponentRef<typeof View>>(null);
  const accessibleCommand = useRef<AccessibleCameraCommand | null>(null);
  const attempt = useRef<AbortController | null>(null);
  const cameraRef = useRef<ActiveCamera | null>(null);
  const slotRef = useRef<SceneSlot | null>(null);
  const layoutEpoch = useRef(0);
  const frameRequest = useRef<number | null>(null);
  const hasTracked = useRef(false);
  const [camera, setCamera] = useState<ActiveCamera | null>(null);
  const [checking, setChecking] = useState(false);
  const [foreground, setForeground] = useState(AppState.currentState !== "background");
  const [slot, setSlot] = useState<SceneSlot | null>(null);
  const [layout, setLayout] = useState<{ token: object; frame: Rect; clip: Rect } | null>(null);
  const [tracking, setTracking] = useState<CameraTracking>("waiting");
  const [placement, setPlacement] = useState<PlacementStatus>("scanning");
  const [placeAgain, setPlaceAgain] = useState(0);
  const [rescan, setRescan] = useState(0);
  const [captionProjection, setCaptionProjection] = useState<CaptionProjection | null>(null);
  const lastArtwork = useRef<Artwork | null>(null);

  const refresh = useCallback(() => {
    if (!cameraRef.current || frameRequest.current !== null) return;
    frameRequest.current = requestAnimationFrame(async () => {
      frameRequest.current = null;
      const current = slotRef.current;
      const host = root.current;
      if (!current || !host || !cameraRef.current) return;
      const version = ++layoutEpoch.current;
      const [bounds, box, scroll] = await Promise.all([
        measure(host), measure(current.frame), current.viewport ? measure(current.viewport) : null,
      ]);
      if (!cameraRef.current || slotRef.current?.token !== current.token || layoutEpoch.current !== version ||
        box.width <= 0 || box.height <= 0 || bounds.width <= 0) return;
      const frame = { ...box, x: box.x - bounds.x, y: box.y - bounds.y };
      const clip = clipFrame(frame, scroll ? {
        ...scroll, x: scroll.x - bounds.x, y: scroll.y - bounds.y,
      } : { ...bounds, x: 0, y: 0 });
      setLayout(previous => previous?.token === current.token &&
        sameRect(previous.frame, frame) && sameRect(previous.clip, clip)
        ? previous : { token: current.token, frame, clip });
    });
  }, []);

  const register = useCallback((next: SceneSlot) => {
    const previous = slotRef.current;
    slotRef.current = next;
    lastArtwork.current = { source: next.source, companion: next.companion };
    setSlot(next);
    if (previous?.token !== next.token || previous?.source !== next.source ||
      Boolean(previous.caption) !== Boolean(next.caption)) setCaptionProjection(null);
    refresh();
  }, [refresh]);

  const unregister = useCallback((token: object) => {
    if (slotRef.current?.token !== token) return;
    slotRef.current = null;
    layoutEpoch.current++;
    setSlot(null);
    setCaptionProjection(null);
  }, []);

  const close = useCallback(() => {
    attempt.current?.abort();
    attempt.current = null;
    cameraRef.current = null;
    layoutEpoch.current++;
    hasTracked.current = false;
    setCamera(null);
    setChecking(false);
    setTracking("waiting");
    setPlacement("scanning");
    setCaptionProjection(null);
  }, []);

  const toggle = useCallback(() => {
    if (cameraRef.current || attempt.current) {
      close();
      return;
    }
    const controller = new AbortController();
    attempt.current = controller;
    setChecking(true);
    void prepareCamera(true, controller.signal, setSystemCameraPrompt).then(result => {
      if (controller.signal.aborted || attempt.current !== controller) return;
      if (result.kind === "ready") {
        cameraRef.current = result;
        setCamera(result);
        refresh();
      } else {
        showCameraError(result.kind);
      }
    }).catch(() => {
      if (!controller.signal.aborted) showCameraError("failed");
    }).finally(() => {
      if (attempt.current === controller) {
        attempt.current = null;
        setChecking(false);
      }
    });
  }, [close, refresh, setSystemCameraPrompt]);

  const failed = useCallback(() => {
    close();
    showCameraError("failed");
  }, [close]);

  const reportTracking = useCallback((value: CameraTracking) => {
    if (value === "normal" || value === "limited") hasTracked.current = true;
    setTracking(value);
  }, []);

  const mountedCamera = !!camera && !!layout;
  useEffect(() => {
    if (!mountedCamera) return;
    const timer = setTimeout(() => {
      if (!hasTracked.current) failed();
    }, 15_000);
    return () => clearTimeout(timer);
  }, [mountedCamera, failed, rescan]);

  useEffect(() => {
    let background = AppState.currentState === "background";
    const subscription = AppState.addEventListener("change", state => {
      if (state === "background") {
        background = true;
        setForeground(false);
      } else if (state === "active" && background) {
        background = false;
        const active = cameraRef.current;
        if (!active) {
          setForeground(true);
          return;
        }
        // Viro pauses its renderer on iOS lifecycle events. Re-check permission
        // before revealing the same world session when the app comes back.
        void readCameraPermission().then(granted => {
          if (cameraRef.current !== active || background) return;
          if (!granted) close();
          setForeground(true);
          refresh();
        }).catch(() => {
          if (cameraRef.current === active) close();
          if (!background) setForeground(true);
        });
      }
    });
    return () => {
      subscription.remove();
      attempt.current?.abort();
      if (frameRequest.current !== null) cancelAnimationFrame(frameRequest.current);
    };
  }, [close, refresh]);

  const art = lastArtwork.current;
  const visible = !!(foreground && slot && layout && slot.token === layout.token &&
    layout.clip.width > 0 && layout.clip.height > 0);
  const visibleToken = camera && visible ? slot?.token : undefined;
  const context = useMemo(() => ({
    live: !!camera, checking, visibleToken, toggle, register, unregister, refresh,
  }), [camera, checking, visibleToken, toggle, register, unregister, refresh]);

  const scanAgain = () => {
    hasTracked.current = false;
    setTracking("waiting");
    setPlacement("scanning");
    setCaptionProjection(null);
    setRescan(value => value + 1);
  };

  const caption = slot?.caption;
  const hasPlacedCompanion = placement === "placed" || placement === "surface-lost" ||
    placement === "image-failed";

  return (
    <SceneContext.Provider value={context}>
      <View ref={root} collapsable={false} style={styles.root} onLayout={refresh}>
        {children}
        {camera && layout && art && (
          <View
            pointerEvents={visible ? "box-none" : "none"}
            accessibilityElementsHidden={!visible}
            importantForAccessibility={visible ? "auto" : "no-hide-descendants"}
            style={[styles.clip, {
              left: layout.clip.x, top: layout.clip.y,
              width: Math.max(1, layout.clip.width), height: Math.max(1, layout.clip.height),
              opacity: visible ? 1 : 0,
              borderRadius: slot?.radius ?? 0,
            }]}
          >
            <View style={{
              position: "absolute",
              left: layout.frame.x - layout.clip.x, top: layout.frame.y - layout.clip.y,
              width: layout.frame.width, height: layout.frame.height,
            }}>
              <ARBoundary onFailure={failed}>
                <camera.CameraView
                  companion={art.companion}
                  source={art.source}
                  interactive={visible}
                  accessibleCommand={accessibleCommand}
                  placeAgain={placeAgain}
                  rescan={rescan}
                  onPlacement={setPlacement}
                  onTracking={reportTracking}
                  onCaptionProjection={visible && caption ? setCaptionProjection : undefined}
                />
              </ARBoundary>
              {visible && (
                <View style={StyleSheet.absoluteFill} pointerEvents="box-none">
                  {caption && (hasPlacedCompanion
                    ? captionProjection && (
                      <SessionCaptionBubble
                        caption={caption}
                        spatial={{ projection: captionProjection, frameHeight: layout.frame.height }}
                      />
                    )
                    : <SessionCaptionBubble caption={caption} />
                  )}
                  <SceneControls
                    tracking={tracking} placement={placement}
                    companion={companionAssets[art.companion].name}
                    onAccessibleAction={action => {
                      const message = accessibleCommand.current?.(action);
                      if (message) announceAccessibility(message);
                    }}
                    onPlaceAgain={() => {
                      setCaptionProjection(null);
                      setPlaceAgain(value => value + 1);
                    }}
                    onScanAgain={scanAgain}
                  />
                  {slot?.overlay}
                </View>
              )}
            </View>
          </View>
        )}
      </View>
    </SceneContext.Provider>
  );
}

const placeActions = [{ name: "place", label: "Place companion on detected surface" }];
const moveActions = [
  { name: "left", label: "Move companion left" },
  { name: "right", label: "Move companion right" },
  { name: "closer", label: "Move companion closer" },
  { name: "farther", label: "Move companion farther away" },
];

function isCameraAction(name: string): name is AccessibleCameraAction {
  return name === "place" || name === "left" || name === "right" || name === "closer" || name === "farther";
}

function SceneControls({ tracking, placement, companion, onAccessibleAction, onPlaceAgain, onScanAgain }: {
  tracking: CameraTracking;
  companion: string;
  onAccessibleAction: (action: AccessibleCameraAction) => void;
  placement: PlacementStatus;
  onPlaceAgain: () => void;
  onScanAgain: () => void;
}) {
  const [canRescan, setCanRescan] = useState(false);
  useEffect(() => {
    if (Platform.OS !== "ios" || (tracking !== "limited" && tracking !== "unavailable")) {
      setCanRescan(false);
      return;
    }
    const timer = setTimeout(() => setCanRescan(true), 4000);
    return () => clearTimeout(timer);
  }, [tracking]);
  const text = tracking === "waiting" || tracking === "unavailable" ? "Finding your surroundings…"
    : tracking === "limited" ? "Move slowly to restore tracking."
      : placement === "scanning" ? "Scan a table or floor"
        : placement === "select" ? "Tap a shaded area to place"
          : placement === "surface-lost" ? "Surface lost"
            : placement === "image-failed" ? "Companion picture unavailable"
              : "Live camera";
  const canReplace = placement === "placed" || placement === "surface-lost" || placement === "image-failed";
  const canPlace = tracking === "normal" && placement === "select";
  const canMove = tracking === "normal" && placement === "placed";
  const spokenStatus = canPlace ? "Surface detected. Place companion is available in Actions."
    : canMove ? `${companion} is on the surface. Move companion is available in Actions.`
      : text;
  useEffect(() => { announceAccessibility(spokenStatus); }, [spokenStatus]);
  return (
    <>
      <View pointerEvents="none" style={styles.status}>
        <Text
          accessible
          accessibilityLabel={spokenStatus}
          accessibilityActions={canPlace ? placeActions : canMove ? moveActions : undefined}
          onAccessibilityAction={event => {
            const { actionName } = event.nativeEvent;
            if (isCameraAction(actionName)) onAccessibleAction(actionName);
          }}
          style={styles.statusText}
        >{text}</Text>
      </View>
      <CameraToggle />
      {(canRescan || canReplace) && (
        <Pressable
          accessibilityRole="button"
          onPress={canRescan ? onScanAgain : onPlaceAgain}
          style={({ pressed }) => [styles.placeAgain, pressed && { opacity: 0.75 }]}
        >
          <View style={styles.placeAgainFill}>
            <Text style={styles.actionText}>{canRescan ? "Scan again" : "Place again"}</Text>
          </View>
        </Pressable>
      )}
    </>
  );
}

export function CameraToggle() {
  const { live, checking, toggle } = useLiveScene();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={checking ? "Cancel opening camera" : live ? "Turn off camera" : "Turn on camera"}
      onPress={toggle}
      style={({ pressed }) => [styles.corner, styles.cameraButton, pressed && { opacity: 0.75 }]}
    >
      <Image style={styles.cameraArt} source={live ? navigationAssets.cameraOff : navigationAssets.cameraOn} accessible={false} />
    </Pressable>
  );
}

export function SceneViewport({ children, onLayout, scrollEnabled, directionalLockEnabled,
  contentContainerStyle }: {
  children: ReactNode;
  onLayout?: (event: LayoutChangeEvent) => void;
  scrollEnabled?: boolean;
  directionalLockEnabled?: boolean;
  contentContainerStyle?: StyleProp<ViewStyle>;
}) {
  const viewport = useRef<ComponentRef<typeof ScrollView>>(null);
  const { refresh } = useLiveScene();
  return (
    <ViewportContext.Provider value={viewport}>
      <ScrollView ref={viewport} onLayout={event => { onLayout?.(event); refresh(); }}
        onContentSizeChange={refresh} onScroll={refresh}
        scrollEventThrottle={32} scrollEnabled={scrollEnabled}
        directionalLockEnabled={directionalLockEnabled}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={contentContainerStyle}
      >
        {children}
      </ScrollView>
    </ViewportContext.Provider>
  );
}

export function LiveSceneWindow({ companion, source, radius, style, children, overlay, caption }: Artwork & {
  radius: number;
  style?: StyleProp<ViewStyle>;
  children: ReactNode;
  overlay?: SceneSlot["overlay"];
  caption?: SceneCaption;
}) {
  const frame = useRef<ComponentRef<typeof View>>(null);
  const token = useRef({});
  const viewport = useContext(ViewportContext);
  const { visibleToken, register, unregister, refresh } = useLiveScene();
  const focused = useRef(false);
  const inputs = useRef({ companion, source, radius, overlay, caption });
  inputs.current = { companion, source, radius, overlay, caption };
  const publish = useCallback(() => {
    if (focused.current && frame.current) register({
      token: token.current, frame: frame.current, viewport: viewport?.current ?? null,
      ...inputs.current,
    });
  }, [register, viewport]);
  useFocusEffect(useCallback(() => {
    focused.current = true;
    publish();
    // Measure again after the native screen transition.
    const transition = setTimeout(refresh, 360);
    return () => {
      focused.current = false;
      clearTimeout(transition);
      unregister(token.current);
    };
  }, [publish, refresh, unregister]));
  useLayoutEffect(() => {
    publish();
  }, [companion, source, radius, overlay, caption, publish]);

  return (
    <View ref={frame} collapsable={false} style={style} onLayout={() => { publish(); refresh(); }}>
      {visibleToken === token.current ? null : <>
        {children}
        {caption && <SessionCaptionBubble caption={caption} />}
        <CameraToggle />
        {overlay}
      </>}
      {caption && <AccessibleSceneCaption caption={caption} />}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  clip: { position: "absolute", overflow: "hidden", zIndex: 12 },
  corner: {
    position: "absolute", minWidth: 46, minHeight: 46, borderRadius: 15,
    borderWidth: 1, borderColor: colors.border, backgroundColor: sceneControlFill,
    alignItems: "center", justifyContent: "center", zIndex: 100,
  },
  cameraButton: { right: 8, top: 8 },
  cameraArt: { width: 30, height: 30, resizeMode: "contain" },
  status: { position: "absolute", top: 10, left: 10, right: 64, alignItems: "flex-start" },
  statusText: {
    backgroundColor: sceneControlFill, color: colors.text, fontFamily: "Inter",
    fontSize: 13, borderRadius: 9, overflow: "hidden",
    paddingHorizontal: 8, paddingVertical: 5,
  },
  placeAgain: {
    position: "absolute", left: 8, bottom: 4, minHeight: 44, minWidth: 44,
    justifyContent: "center", alignItems: "flex-start", zIndex: 100,
  },
  placeAgainFill: {
    minHeight: 32, paddingHorizontal: 9, paddingVertical: 4, justifyContent: "center",
    borderWidth: 1, borderColor: colors.border, borderRadius: 11, backgroundColor: sceneControlFill,
  },
  actionText: { fontFamily: "Inter", color: colors.text, fontSize: 12, fontWeight: "600" },
});
