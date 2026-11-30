import { useEffect, useMemo, useRef, useState } from "react";
import { Animated, Easing, PanResponder, Platform } from "react-native";
import {
  CompanionCarousel,
  companionLayers,
  nearestCompanionPosition,
  isCompanionSwipe,
} from "../domain/companionCarousel";

export function useCompanionCarousel(
  index: number,
  width: number,
  reducedMotion: boolean,
  onSelect: (index: number) => void,
) {
  const phase = useRef(new Animated.Value(index)).current;
  const [dragging, setDragging] = useState(false);
  const [layers, setLayers] = useState(() => companionLayers(index));
  const layerRef = useRef(layers);
  const operation = useRef(0);
  const latest = useRef({ width, reducedMotion, onSelect });
  latest.current = { width, reducedMotion, onSelect };
  const [controller] = useState(() => new CompanionCarousel(index, {
    stop: callback => {
      ++operation.current;
      phase.stopAnimation(callback);
    },
    move: value => {
      if (!latest.current.reducedMotion) phase.setValue(value);
    },
    settle: value => {
      const request = ++operation.current;
      if (latest.current.reducedMotion) {
        phase.setValue(value);
      } else {
        phase.stopAnimation(current => {
          if (request !== operation.current) return;
          Animated.timing(phase, {
            toValue: nearestCompanionPosition(current, value),
            duration: 270,
            // Decelerate immediately after a drag; avoid restarting an ease-in.
            easing: Easing.out(Easing.cubic),
            useNativeDriver: Platform.OS !== "web",
          }).start();
        });
      }
    },
    select: value => latest.current.onSelect(value),
    dragging: setDragging,
  }));
  useEffect(() => {
    controller.activate();
    return () => controller.dispose();
  }, [controller]);
  useEffect(() => {
    // Fabric sorts siblings during React commits, not native Animated prop
    // updates. Commit only when the depth order changes, never every frame.
    const listener = phase.addListener(({ value }) => {
      const next = companionLayers(value);
      if (next.some((layer, i) => layer !== layerRef.current[i])) {
        layerRef.current = next;
        setLayers(next);
      }
    });
    return () => phase.removeListener(listener);
  }, [phase]);
  useEffect(() => { controller.sync(index); }, [controller, index]);
  useEffect(() => {
    if (reducedMotion) controller.cancel();
  }, [controller, reducedMotion]);

  const responder = useMemo(() => PanResponder.create({
    // Leave taps to the existing buttons and vertical drags to the page.
    onMoveShouldSetPanResponderCapture: (_, gesture) =>
      isCompanionSwipe(gesture.dx, gesture.dy, gesture.numberActiveTouches),
    onPanResponderGrant: () => controller.begin(latest.current.width),
    onPanResponderStart: (_, gesture) => {
      if (gesture.numberActiveTouches > 1) controller.cancel();
    },
    onPanResponderMove: (_, gesture) => {
      if (gesture.numberActiveTouches !== 1) controller.cancel();
      else controller.move(gesture.dx);
    },
    onPanResponderRelease: (_, gesture) => controller.release(gesture.dx, gesture.vx),
    onPanResponderTerminationRequest: () => true,
    onPanResponderTerminate: () => controller.cancel(),
  }), [controller]);

  return { phase, layers, dragging, controller, panHandlers: responder.panHandlers };
}
