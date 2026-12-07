import { useCallback, useEffect, useRef, type RefObject } from "react";
import { useIsFocused } from "expo-router/react-navigation";
import { AccessibilityInfo, Platform, type HostInstance } from "react-native";

export function announceAccessibility(message: string) {
  if (Platform.OS === "ios") AccessibilityInfo.announceForAccessibilityWithOptions(message, { queue: true });
  else if (Platform.OS === "android") AccessibilityInfo.announceForAccessibility(message);
}

export function focusAccessibility(target: HostInstance | null | undefined) {
  if (target && Platform.OS !== "web") AccessibilityInfo.sendAccessibilityEvent(target, "focus");
}

/** Open once the native dialog is presented and restore the origin after dismissal. */
export function useAccessibilityFocus(
  visible: boolean,
  opener?: RefObject<HostInstance | null>,
  fallback?: RefObject<HostInstance | null>,
) {
  const focused = useIsFocused();
  const heading = useRef<HostInstance | null>(null);
  const restore = useRef(false);
  const frame = useRef<number | null>(null);
  const isVisible = useRef(visible);
  isVisible.current = visible;

  const onShow = useCallback(() => {
    if (focused && isVisible.current) focusAccessibility(heading.current);
  }, [focused]);

  const onDismiss = useCallback(() => {
    if (!restore.current || isVisible.current) return;
    restore.current = false;
    if (focused) focusAccessibility(opener?.current ?? fallback?.current);
  }, [focused, opener, fallback]);

  useEffect(() => {
    if (visible) {
      restore.current = true;
      return;
    }
    // Android Modal does not emit onDismiss. iOS calls it when the native
    // transition ends; the delayed fallback also covers custom sheets.
    if (!restore.current || Platform.OS === "web") return;
    const timeout = setTimeout(onDismiss, 350);
    return () => clearTimeout(timeout);
  }, [visible, onDismiss]);

  const afterLayout = useCallback(() => {
    if (frame.current !== null) cancelAnimationFrame(frame.current);
    frame.current = requestAnimationFrame(() => {
      frame.current = null;
      onShow();
    });
  }, [onShow]);

  useEffect(() => () => {
    if (frame.current !== null) cancelAnimationFrame(frame.current);
  }, []);

  return { heading, onShow, onDismiss, afterLayout };
}

export function spokenDuration(seconds: number) {
  const minutes = Math.floor(seconds / 60);
  const remainder = Math.floor(seconds % 60);
  const parts = [];
  if (minutes) parts.push(`${minutes} ${minutes === 1 ? "minute" : "minutes"}`);
  if (remainder || !minutes) parts.push(`${remainder} ${remainder === 1 ? "second" : "seconds"}`);
  return parts.join(", ");
}
