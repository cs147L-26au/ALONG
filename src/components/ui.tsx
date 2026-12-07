import { SceneViewport } from "./LiveScene";
import React, { type ComponentProps, type ReactNode } from "react";
import {
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text as NativeText,
  View,
  type TextProps,
  type StyleProp,
  type ViewStyle,
  type LayoutChangeEvent,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Svg, { Circle, Ellipse, Path } from "react-native-svg";
import { colors } from "../theme/theme";
import { navigationAssets } from "../theme/assets";

export function Text({
  variant = "body",
  style,
  ...props
}: TextProps & { variant?: "body" | "title" | "heading" | "small"; ref?: ComponentProps<typeof NativeText>["ref"] }) {
  return (
    <NativeText
      {...props}
      style={[
        styles.text,
        variant === "title" && styles.title,
        variant === "heading" && styles.heading,
        variant === "small" && styles.small,
        style,
      ]}
    />
  );
}

export type IconName =
  | "paw"
  | "history"
  | "library"
  | "refresh"
  | "undo"
  | "chevron"
  | "clock"
  | "check"
  | "close"
  | "pause"
  | "play"
  | "settings"
  | "pencil"
  | "trash";
export function Icon({
  name,
  size = 24,
  color = colors.text,
  filled = false,
}: {
  name: IconName;
  size?: number;
  color?: string;
  filled?: boolean;
}) {
  const paths: Partial<Record<IconName, string>> = {
    library:
      "M12 5C8 2 3 3 2 4v15c4-2 7-1 10 1 3-2 6-3 10-1V4c-4-2-7-1-10 1v15",
    refresh: "M20 7a9 9 0 1 0 1 9M20 2v6h-6",
    undo: "M8 4 2 10l6 6M2 10h12a7 7 0 0 1 7 7v3",
    pencil: "m16 3 5 5M4 20l4-1L21 6a2.1 2.1 0 0 0-3-3L5 16l-1 4Z",
    trash: "M3 6h18M9 6V4h6v2M5 6l1 14h12l1-14M10 10v6M14 10v6",
    chevron: "m9 5 7 7-7 7",
    check: "m4 12 5 5L20 6",
    close: "m6 6 12 12M18 6 6 18",
    pause: "M8 5v14M16 5v14",
    play: "m8 4 12 8-12 8Z",
    settings: "M3 6h7m5 0h6M3 18h12m5 0h1M3 12h2m5 0h11",
  };
  return (
    <View
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    >
      <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
        {name === "paw" ? (
          <>
            <Ellipse
              cx="6"
              cy="7"
              rx="2.3"
              ry="3"
              fill={filled ? color : "none"}
              stroke={color}
              strokeWidth="1.6"
            />
            <Ellipse
              cx="12"
              cy="4.5"
              rx="2.3"
              ry="3"
              fill={filled ? color : "none"}
              stroke={color}
              strokeWidth="1.6"
            />
            <Ellipse
              cx="18"
              cy="7"
              rx="2.3"
              ry="3"
              fill={filled ? color : "none"}
              stroke={color}
              strokeWidth="1.6"
            />
            <Path
              d="M5 18c0-3 4-7 7-7s7 4 7 7c0 4-5 1-7 1s-7 3-7-1Z"
              fill={filled ? color : "none"}
              stroke={color}
              strokeWidth="1.6"
            />
          </>
        ) : name === "clock" || name === "history" ? (
          <>
            <Circle cx="12" cy="12" r="9" stroke={color} strokeWidth="1.8" />
            <Path
              d="M12 6v6l4 2"
              stroke={color}
              strokeWidth="1.8"
              strokeLinecap="round"
            />
            {name === "history" && (
              <Path d="M2 3v5h5" stroke={color} strokeWidth="1.8" />
            )}
          </>
        ) : (
          <>
            <Path
              d={paths[name]}
              stroke={color}
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            {name === "settings" && (
              <>
                <Circle cx="12" cy="6" r="2" stroke={color} />
                <Circle cx="7" cy="12" r="2" stroke={color} />
                <Circle cx="17" cy="18" r="2" stroke={color} />
              </>
            )}
          </>
        )}
      </Svg>
    </View>
  );
}

export function Button({
  label,
  onPress,
  icon,
  secondary = false,
  disabled = false,
  ref,
  style,
}: {
  label: string;
  onPress: () => void;
  icon?: ReactNode;
  ref?: ComponentProps<typeof Pressable>["ref"];
  secondary?: boolean;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
}) {
  return (
    <Pressable
      ref={ref}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled }}
      onPress={onPress}
      disabled={disabled}
      style={({ pressed }) => [
        styles.button,
        secondary && styles.secondary,
        disabled && { opacity: 0.45 },
        pressed && { opacity: 0.75 },
        style,
      ]}
    >
      {icon}
      <Text
        style={[
          styles.buttonText,
          { color: secondary ? colors.text : colors.card },
        ]}
      >
        {label}
      </Text>
    </Pressable>
  );
}

export function Page({
  children,
  title,
  back,
  home,
  right,
  scroll = true,
  header,
  contentStyle,
  onViewportLayout,
  liveScene = false,
  top,
}: {
  children: ReactNode;
  title?: string;
  back?: () => void;
  home?: () => void;
  right?: ReactNode;
  scroll?: boolean;
  header?: ReactNode;
  contentStyle?: StyleProp<ViewStyle>;
  top?: ReactNode;
  liveScene?: boolean;
  onViewportLayout?: (event: LayoutChangeEvent) => void;
}) {
  const content = (
    <View style={[styles.content, contentStyle]}>{children}</View>
  );
  return (
    <SafeAreaView
      style={styles.page}
      edges={["top", "bottom", "left", "right"]}
    >
      {header ??
        (title && (
          <View style={styles.header}>
            {back ? (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Go back"
                onPress={back}
                style={styles.nav}
              >
                <Image source={navigationAssets.back} style={styles.navArt} />
              </Pressable>
            ) : (
              <View style={styles.navSpace} />
            )}
            <Text
              accessibilityRole="header"
              variant="heading"
              style={styles.headerTitle}
            >
              {title}
            </Text>
            {right ??
              (home ? (
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Go home"
                  onPress={home}
                  style={styles.nav}
                >
                  <Image source={navigationAssets.home} style={styles.navArt} />
                </Pressable>
              ) : (
                <View style={styles.navSpace} />
              ))}
          </View>
        ))}
      {top}
      {scroll && liveScene ? (
        <SceneViewport onLayout={onViewportLayout} contentContainerStyle={styles.scroll}>
          {content}
        </SceneViewport>
      ) : scroll ? (
        <ScrollView
          onLayout={onViewportLayout}
          contentContainerStyle={styles.scroll}
          keyboardShouldPersistTaps="handled"
        >
          {content}
        </ScrollView>
      ) : (
        content
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.paper },
  scroll: { flexGrow: 1, paddingBottom: 20 },
  content: {
    width: "100%",
    maxWidth: 600,
    alignSelf: "center",
    paddingHorizontal: 20,
    paddingTop: 12,
    gap: 18,
  },
  text: {
    color: colors.text,
    fontFamily: "Inter",
    fontSize: 16,
    lineHeight: 24,
  },
  title: { fontFamily: "Lora", fontSize: 32, lineHeight: 40 },
  heading: { fontFamily: "Lora", fontSize: 22, lineHeight: 29 },
  small: { fontSize: 14, lineHeight: 21, color: colors.muted },
  button: {
    minHeight: 54,
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderRadius: 20,
    backgroundColor: colors.primary,
    borderWidth: 1,
    borderColor: colors.primary,
    alignItems: "center",
    justifyContent: "center",
    flexDirection: "row",
    gap: 10,
  },
  secondary: { backgroundColor: colors.card, borderColor: colors.border },
  buttonText: { fontWeight: "600", textAlign: "center" },
  header: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingHorizontal: 18,
    paddingTop: 4,
    paddingBottom: 8,
    width: "100%",
    maxWidth: 620,
    alignSelf: "center",
  },
  headerTitle: { flex: 1, textAlign: "center" },
  nav: {
    width: 52,
    height: 52,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.card,
    justifyContent: "center",
    alignItems: "center",
  },
  navArt: { width: 34, height: 34, resizeMode: "contain" },
  navSpace: { width: 52 },
});
