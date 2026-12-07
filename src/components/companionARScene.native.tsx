import { createContext, useContext, useEffect, useImperativeHandle, useRef, useState, type RefObject } from "react";
import { Asset } from "expo-asset";
import { Image, PixelRatio, StyleSheet, View, type GestureResponderEvent } from "react-native";
import type { ViroAnchor, ViroCameraTransform } from "@reactvision/react-viro";
import { companionArtBounds } from "../theme/companionArtBounds";
import { companionAssets } from "../theme/assets";
import { accessibleSurfacePlacement, accessibleSurfaceStep, hitsSprite, horizontalSurface, intersectPlaneRay, nearestSurfaceHit, pointOnSurface, type HorizontalSurface, type Point2, type Point3 } from "./arPlaneGeometry";
import { captionWorldPoints, projectCaption, type CaptionProjection } from "./sceneCaptionPosition";
import type { CameraViewProps, PlacementStatus } from "./cameraPreviewRuntime";

type Viro = typeof import("@reactvision/react-viro");
type Placement = { anchorId: string; feet: Point3; normal: Point3; id: number };
type Projection = {
  project: (point: Point3) => Promise<{ screenPosition: Point2 }>;
  unproject: (point: Point3) => Promise<{ position: Point3 }>;
  resetARSession: (resetTracking: boolean, removeAnchors: boolean) => void;
};

type Touch = {
  start: Point2;
  latest: Point2;
  placement: Placement | null;
  moved: boolean;
  released: boolean;
  offset?: Point2;
  queued: boolean;
  projecting: boolean;
};

type SceneInput = {
  begin: (point: Point2) => void;
  move: (point: Point2) => void;
  end: (point: Point2) => void;
  cancel: () => void;
};

const surfaceMaterial = "AlongPlacementSurface";
const markerMaterial = "AlongPlacementMarker";
const height = 0.25;
const horizontalDetection = ["PlanesHorizontal"];
const flat: Point3 = [-90, 0, 0];
const dist = (a: Point2, b: Point2) => Math.hypot(a[0] - b[0], a[1] - b[1]);

function visibleCorners(
  feet: Point3,
  camera: ViroCameraTransform,
  width: number,
  visibleHalfWidth: number,
  visibleHeight: number,
): Point3[] {
  const [dx, dz] = [camera.position[0] - feet[0], camera.position[2] - feet[2]];
  const length = Math.hypot(dx, dz);
  if (length < 0.001) return [];
  const [sideX, sideZ] = [dz / length, -dx / length];
  const insetWidth = width * visibleHalfWidth;
  const corners: Point3[] = [];
  for (const x of [-insetWidth, insetWidth]) {
    for (const y of [0, visibleHeight]) {
      const corner: Point3 = [feet[0] + x * sideX, feet[1] + y, feet[2] + x * sideZ];
      const depth = camera.forward.reduce((sum, value, i) => sum + value * (corner[i] - camera.position[i]), 0);
      if (depth <= 0.02) return [];
      corners.push(corner);
    }
  }
  return corners;
}

export function createCompanionCameraView(viro: Viro) {
  const { ViroARScene, ViroARSceneNavigator, ViroNode, ViroPolygon, ViroQuad, ViroImage,
    ViroMaterials, ViroTrackingStateConstants } = viro;

  ViroMaterials.createMaterials({
    [surfaceMaterial]: {
      lightingModel: "Constant", diffuseColor: "rgba(87, 193, 151, 0.38)",
      cullMode: "None", blendMode: "Alpha", writesToDepthBuffer: false,
    },
    [markerMaterial]: {
      lightingModel: "Constant", diffuseColor: "#C2EF86", cullMode: "None",
    },
  });

  const Controls = createContext<(CameraViewProps & { input: RefObject<SceneInput | null> }) | null>(null);

  function CompanionScene({ arSceneNavigator }: { arSceneNavigator?: Projection } = {}) {
    const controls = useContext(Controls);
    if (!controls) throw new Error("Missing AR preview controls");
    const { companion, source: nextSource, interactive, onCaptionProjection, placeAgain, rescan, onTracking, onPlacement, input, accessibleCommand } = controls;
    const [surfaces, setSurfaces] = useState(new Map<string, HorizontalSurface>());
    const [placement, setPlacement] = useState<Placement | null>(null);
    const [tracking, setTracking] = useState(false);
    const surfacesRef = useRef(surfaces);
    const placementRef = useRef<Placement | null>(null);
    const trackingRef = useRef(false);
    const pose = useRef<ViroCameraTransform | null>(null);
    const touch = useRef<Touch | null>(null);
    const serial = useRef(0);
    const appliedRescan = useRef(rescan);
    const [failedImageId, setFailedImageId] = useState<number | null>(null);

    const [source, setSource] = useState(nextSource);
    const captionRequest = useRef(false);
    const lastCaptionSample = useRef(0);
    const captionOutput = useRef<{
      callback: CameraViewProps["onCaptionProjection"];
      projection: CaptionProjection | null;
    }>({ callback: onCaptionProjection, projection: null });
    useEffect(() => {
      captionOutput.current = { callback: onCaptionProjection, projection: null };
      return () => { captionOutput.current.callback = undefined; };
    }, [onCaptionProjection, nextSource, placeAgain, rescan]);

    useEffect(() => {
      let keep = true;
      const art = companionArtBounds[nextSource] ? nextSource : companionAssets[companion].body;
      void Asset.fromModule(art).downloadAsync().then(() => {
        if (keep) { setFailedImageId(null); setSource(art); }
      }).catch(() => {
        if (keep) setSource(companionAssets[companion].body);
      });
      return () => { keep = false; };
    }, [nextSource, companion]);
    useEffect(() => {
      if (!interactive) touch.current = null;
    }, [interactive]);

    const image = Image.resolveAssetSource(source);
    const width = image?.width && image.height ? height * image.width / image.height : height;
    const art = companionArtBounds[source] ?? { halfWidth: 0.45, top: 0.06, bottom: 0.96 };
    const lift = height * (art.bottom - 0.5);
    const visibleHeight = height * (art.bottom - art.top);
    // RN reports points; the Viro renderer projects into viewport pixels on both platforms.
    const pixelRatio = PixelRatio.get();

    const movePlacement = (next: Placement) => {
      placementRef.current = next;
      setPlacement(next);
    };

    useEffect(() => {
      touch.current = null;
      placementRef.current = null;
      setPlacement(null);
      return () => { touch.current = null; };
    }, [placeAgain]);

    useEffect(() => {
      if (appliedRescan.current === rescan) return;
      appliedRescan.current = rescan;
      touch.current = null;
      surfacesRef.current = new Map();
      setSurfaces(surfacesRef.current);
      placementRef.current = null;
      setPlacement(null);
      trackingRef.current = false;
      setTracking(false);
      arSceneNavigator?.resetARSession(true, true);
    }, [arSceneNavigator, rescan]);

    const selectedSurface = placement && surfaces.get(placement.anchorId);
    const imageFailed = !!placement && failedImageId === placement.id;
    const status: PlacementStatus = placement
      ? !selectedSurface ? "surface-lost" : imageFailed ? "image-failed" : "placed"
      : surfaces.size ? "select" : "scanning";

    useEffect(() => onPlacement(status), [onPlacement, status]);

    const updateSurface = (id: string, next: HorizontalSurface | null) => {
      if (!next && !surfacesRef.current.has(id)) return;
      const updated = new Map(surfacesRef.current);
      if (next) updated.set(id, next);
      else {
        updated.delete(id);
        if (placementRef.current?.anchorId === id) touch.current = null;
      }
      surfacesRef.current = updated;
      setSurfaces(updated);
      // Plane detection can refine its origin and boundary. A placed square stays in world space.
    };

    const onAnchor = (anchor: ViroAnchor) => {
      if (anchor?.anchorId && anchor.type === "plane") {
        updateSurface(anchor.anchorId, horizontalSurface(anchor));
      }
    };

    const isCurrent = (gesture: Touch) => touch.current === gesture && trackingRef.current;

    async function rayAt([x, y]: Point2): Promise<[Point3, Point3] | null> {
      if (!arSceneNavigator) return null;
      const px = x * pixelRatio;
      const py = y * pixelRatio;
      const [near, far] = await Promise.all([
        arSceneNavigator.unproject([px, py, 0]),
        arSceneNavigator.unproject([px, py, 1]),
      ]);
      return [near.position, far.position];
    }

    async function placeAt(gesture: Touch) {
      try {
        const ray = await rayAt(gesture.latest);
        if (!ray || !isCurrent(gesture) || placementRef.current) return;
        const hit = nearestSurfaceHit(surfacesRef.current, ...ray);
        if (hit) {
          movePlacement({ anchorId: hit.anchorId, feet: hit.feet, normal: hit.normal, id: ++serial.current });
          console.info("[ALONG AR] Companion placed at touch ray");
        }
      } catch (error) {
        if (isCurrent(gesture)) console.info("[ALONG AR] Placement projection failed", error);
      } finally {
        if (touch.current === gesture) touch.current = null;
      }
    }

    async function dragLatest(gesture: Touch) {
      const { offset, placement: original } = gesture;
      if (!offset || !original || !gesture.moved || gesture.projecting || !isCurrent(gesture)) return;
      gesture.projecting = true;
      try {
        // Keep a single ray in flight and coalesce fast moves to the most recent sample.
        while (gesture.queued && isCurrent(gesture)) {
          gesture.queued = false;
          const [x, y] = gesture.latest;
          const ray = await rayAt([x - offset[0], y - offset[1]]);
          const current = placementRef.current;
          if (!ray || !isCurrent(gesture) || current?.id !== original.id) return;
          const surface = surfacesRef.current.get(original.anchorId);
          const candidate = intersectPlaneRay(...ray, original.feet, original.normal);
          if (surface && candidate && pointOnSurface(surface, candidate, Infinity)) {
            movePlacement({ ...current, feet: candidate });
          }
        }
      } catch (error) {
        if (isCurrent(gesture)) console.info("[ALONG AR] Drag projection failed", error);
      } finally {
        gesture.projecting = false;
        if (gesture.released && touch.current === gesture) touch.current = null;
      }
    }

    async function grab(gesture: Touch, original: Placement, camera: ViroCameraTransform) {
      const corners = visibleCorners(original.feet, camera, width, art.halfWidth, visibleHeight);
      if (!arSceneNavigator || !corners.length) {
        touch.current = null;
        return;
      }
      try {
        const projected = await Promise.all([...corners, original.feet].map(async point => {
          const { screenPosition: [x, y] } = await arSceneNavigator.project(point);
          return [x / pixelRatio, y / pixelRatio] as Point2;
        }));
        if (!isCurrent(gesture)) return;
        const feet = projected.pop();
        if (!feet || !feet.every(Number.isFinite) || !hitsSprite(gesture.start, projected)) {
          touch.current = null;
          return;
        }
        gesture.offset = [gesture.start[0] - feet[0], gesture.start[1] - feet[1]];
        void dragLatest(gesture);
      } catch (error) {
        if (isCurrent(gesture)) {
          touch.current = null;
          console.info("[ALONG AR] Grip projection failed", error);
        }
      }
    }

    useImperativeHandle(accessibleCommand, () => action => {
      const camera = pose.current;
      if (!interactive || !trackingRef.current || !camera) return "Tracking is not ready. You can turn off the camera to continue.";
      const current = placementRef.current;
      if (action === "place") {
        if (current) return "Companion already placed.";
        const hit = accessibleSurfacePlacement(surfacesRef.current, camera.position, camera.forward);
        if (!hit) return "No suitable surface in front of the camera. You can turn off the camera to continue.";
        touch.current = null;
        movePlacement({ anchorId: hit.anchorId, feet: hit.feet, normal: hit.normal, id: ++serial.current });
        return ""; // The transition to the placed status announces success.
      }
      if (!current) return "Place the companion first.";
      const surface = surfacesRef.current.get(current.anchorId);
      if (!surface) return "Surface lost. Use Place again or turn off the camera.";
      const feet = accessibleSurfaceStep(surface, current.feet, camera.forward, action, camera.position);
      if (!feet) return "Cannot move farther in that direction on this surface.";
      touch.current = null;
      movePlacement({ ...current, feet, normal: surface.axes[1] });
      return `Companion moved ${action}.`;
    });

    useImperativeHandle(input, () => ({
      begin(point) {
        touch.current = null;
        if (!interactive || !trackingRef.current) return;
        const current = placementRef.current;
        if (current && (!surfacesRef.current.has(current.anchorId) || !pose.current)) return;
        const gesture: Touch = {
          start: point, latest: point, placement: current, moved: false,
          released: false, queued: false, projecting: false,
        };
        touch.current = gesture;
        if (current && pose.current) void grab(gesture, current, pose.current);
      },
      move(point) {
        const gesture = touch.current;
        if (!gesture || gesture.released) return;
        gesture.latest = point;
        gesture.moved ||= dist(gesture.start, point) > (gesture.placement ? 3 : 8);
        gesture.queued = true;
        if (gesture.placement) void dragLatest(gesture);
      },
      end(point) {
        const gesture = touch.current;
        if (!gesture || gesture.released) return;
        gesture.released = true;
        gesture.moved ||= dist(gesture.start, point) > (gesture.placement ? 3 : 8);
        if (!gesture.placement) {
          if (!gesture.moved) void placeAt(gesture);
          else touch.current = null;
        } else if (gesture.moved) {
          gesture.queued ||= dist(gesture.latest, point) > 0.5;
          gesture.latest = point;
          void dragLatest(gesture);
        } else {
          touch.current = null;
        }
      },
      cancel() {
        touch.current = null;
      },
    }));

    const imageCenter: Point3 | null = placement
      ? [placement.feet[0], placement.feet[1] + lift, placement.feet[2]]
      : null;
    const visibleSurfaces = placement
      ? selectedSurface ? [[placement.anchorId, selectedSurface] as const] : []
      : [...surfaces];

    return (
      <ViroARScene
        anchorDetectionTypes={horizontalDetection}
        onAnchorFound={onAnchor}
        onAnchorUpdated={onAnchor}
        onAnchorRemoved={anchor => {
          if (anchor?.anchorId) updateSurface(anchor.anchorId, null);
        }}
        onCameraTransformUpdate={transform => {
          pose.current = transform;
          const current = placementRef.current;
          const output = captionOutput.current;
          const publish = output.callback;
          if (!publish || !current || !arSceneNavigator || !trackingRef.current ||
            captionRequest.current || Date.now() - lastCaptionSample.current < 50) return;
          const head: Point3 = [current.feet[0], current.feet[1] + visibleHeight, current.feet[2]];
          const points = captionWorldPoints(head, transform.position);
          const bottom = points[1];
          const depth = transform.forward.reduce(
            (total, axis, i) => total + axis * (bottom[i] - transform.position[i]), 0,
          );
          if (!(depth > 0.05)) {
            if (output.projection) {
              output.projection = null;
              publish(null);
            }
            return;
          }
          lastCaptionSample.current = Date.now();
          captionRequest.current = true;
          void Promise.all(points.map(async point => {
            const { screenPosition: [x, y] } = await arSceneNavigator.project(point);
            return [x / pixelRatio, y / pixelRatio] as Point2;
          }))
            .then(([headPoint, bottomPoint, edgePoint]) => {
              if (!trackingRef.current || placementRef.current?.id !== current.id ||
                captionOutput.current !== output || output.callback !== publish) return;
              const next = projectCaption(headPoint, bottomPoint, edgePoint);
              const previous = output.projection;
              if (next && (!previous || Math.abs(next.x - previous.x) > 0.75 ||
                Math.abs(next.bottomY - previous.bottomY) > 0.75 ||
                Math.abs(next.scale - previous.scale) > 0.003)) {
                output.projection = next;
                publish(next);
              }
            })
            .catch(() => { /* Keep the last valid projection during frame transitions. */ })
            .finally(() => { captionRequest.current = false; });
        }}
        onTrackingUpdated={(state, reason) => {
          const normal = state === ViroTrackingStateConstants.TRACKING_NORMAL;
          trackingRef.current = normal;
          if (!normal) touch.current = null;
          setTracking(normal);
          onTracking(normal ? "normal" : state === ViroTrackingStateConstants.TRACKING_LIMITED
            ? "limited" : "unavailable", reason);
        }}
      >
        {visibleSurfaces.map(([id, surface]) => (
          <ViroNode key={id} position={surface.origin} rotation={surface.rotation}>
            <ViroPolygon
              vertices={surface.boundary.map(([x, z]): Point2 => [x, -z])}
              holes={[]}
              rotation={flat}
              materials={[surfaceMaterial]}
              opacity={placement || !tracking ? 0.35 : 1}
              ignoreEventHandling
            />
          </ViroNode>
        ))}
        {placement && imageCenter && (
          <ViroNode key={placement.id}>
            <ViroQuad
              position={placement.feet}
              rotation={flat}
              width={0.034}
              height={0.034}
              materials={[markerMaterial]}
              ignoreEventHandling
            />
            <ViroImage
              position={imageCenter}
              source={source}
              width={width}
              height={height}
              transformBehaviors="billboardY"
              ignoreEventHandling
              onLoadEnd={event => {
                if (!event.nativeEvent.success && placementRef.current?.id === placement.id) {
                  const fallback = companionAssets[companion].body;
                  if (source !== fallback) setSource(fallback);
                  else setFailedImageId(placement.id);
                  console.info("[ALONG AR] Companion image did not load", companion);
                }
              }}
            />
          </ViroNode>
        )}
      </ViroARScene>
    );
  }

  const initialScene = { scene: CompanionScene };

  function location(event: GestureResponderEvent): Point2 {
    return [event.nativeEvent.locationX, event.nativeEvent.locationY];
  }

  return function CompanionCameraView(props: CameraViewProps) {
    const input = useRef<SceneInput | null>(null);
    return (
      <Controls.Provider value={{ ...props, input }}>
        <View style={styles.camera}>
          <View style={StyleSheet.absoluteFill} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
            <ViroARSceneNavigator initialScene={initialScene} autofocus />
          </View>
          <View
            style={StyleSheet.absoluteFill}
            collapsable={false}
            pointerEvents={props.interactive ? "auto" : "none"}
            accessible={false}
            onStartShouldSetResponder={() => true}
            onResponderGrant={event => input.current?.begin(location(event))}
            onResponderStart={event => {
              if (event.nativeEvent.touches.length > 1) input.current?.cancel();
            }}
            onResponderMove={event => {
              if (event.nativeEvent.touches.length === 1) input.current?.move(location(event));
            }}
            onResponderRelease={event => input.current?.end(location(event))}
            onResponderTerminate={() => input.current?.cancel()}
          />
        </View>
      </Controls.Provider>
    );
  };
}

const styles = StyleSheet.create({ camera: { flex: 1 } });
