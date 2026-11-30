import { useState } from "react";
import { useRouter } from "expo-router";
import {
  Image,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  useWindowDimensions,
  View,
} from "react-native";
import {
  SafeAreaView,
  useSafeAreaInsets,
} from "react-native-safe-area-context";
import Svg, { Path } from "react-native-svg";
import {
  HomeCompanion,
  HOME_SCENE_OVERLAY_Z,
  useReducedMotion,
} from "../components/HomeCompanion";
import { CloudSyncNotice } from "../components/CloudSync";
import { useCompanionCarousel } from "../components/useCompanionCarousel";
import { Button, Text } from "../components/ui";
import { useAlong } from "../state/AlongProvider";
import {
  companionAssets,
  navigationAssets,
  sceneAssets,
  type CompanionId,
} from "../theme/assets";
import { colors } from "../theme/theme";

const companions: CompanionId[] = ["sleepy", "rabbit", "tabby"];

// Original inline symbols from the running Figma prototype.
function HomeSymbol({
  name,
}: {
  name: "previous" | "next" | "camera" | "expand";
}) {
  const paths = {
    previous: "m15 5-7 7 7 7",
    next: "m9 5 7 7-7 7",
    camera: "M3 7h4l2-3h6l2 3h4v13H3z M16 13a4 4 0 1 1-8 0 4 4 0 1 1 8 0",
    expand: "M9 3H3v6m12-6h6v6M3 15v6h6m6 0h6v-6",
  };
  return (
    <Svg
      width={name === "camera" ? 23 : 24}
      height={name === "camera" ? 23 : 24}
      viewBox="0 0 24 24"
      fill="none"
      stroke={colors.text}
      strokeWidth={name === "previous" || name === "next" ? 2 : 1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <Path d={paths[name]} />
    </Svg>
  );
}

export default function HomeScreen() {
  const router = useRouter();
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const { profile, selectCompanion, beginDiscovery, storageError } = useAlong();
  const [placeholder, setPlaceholder] = useState<string | null>(null);
  const reducedMotion = useReducedMotion();
  const current = companions.indexOf(profile.companion);
  const companion = companionAssets[profile.companion];
  const contentWidth = Math.min(width - insets.left - insets.right, 600);
  const viewportHeight = Math.min(height - insets.top - insets.bottom, 844);
  const gutter = contentWidth <= 350 ? Math.max(10, contentWidth * 0.033) : 16;
  const gap = Math.max(10, Math.min(viewportHeight * 0.016, 16));
  const bottomPadding = Math.max(22, Math.min(viewportHeight * 0.065, 62));
  const artSize = viewportHeight <= 735 ? 52 : 73;
  const sceneWidth = contentWidth - gutter * 2 - 2;
  const sceneHeight = Math.max(
    Math.max(210, Math.min(viewportHeight * 0.43, 400)),
    viewportHeight - 60 - 4 - bottomPadding - gap - (artSize + 40) - 58,
  );
  // Match object-fit: cover and object-position: center 59% from Figma.
  const roomScale = Math.max(sceneWidth / 700, sceneHeight / 1244);
  const carousel = useCompanionCarousel(
    current,
    sceneWidth,
    reducedMotion,
    index => selectCompanion(companions[index]),
  );
  const actions = [
    {
      label: "Activities",
      image: companion.activities,
      style: styles.activities,
      onPress: () => {
        beginDiscovery();
        router.push("/discover");
      },
    },
    {
      label: `Invite ${companion.name}`,
      image: companion.invite,
      style: styles.invite,
      onPress: () => router.push("/invite"),
    },
    {
      label: "My day",
      image: companion.chat,
      style: styles.myDay,
      onPress: () => router.push("/my-day"),
    },
  ];

  return (
    <SafeAreaView style={styles.page}>
      <ScrollView
        contentContainerStyle={styles.scroll}
        scrollEnabled={!carousel.dragging}
        directionalLockEnabled
      >
        <View style={styles.content}>
          <View style={[styles.header, width <= 350 && styles.compactHeader]}>
            <View style={[styles.brandGroup, width <= 350 && { gap: 5 }]}>
              <Image
                source={navigationAssets.logo}
                style={[styles.logo, width <= 350 && { width: 40, height: 40 }]}
                accessible={false}
              />
              <Text
                accessibilityRole="header"
                accessibilityLabel="ALONG home"
                style={[styles.brand, width <= 350 && { fontSize: 26 }]}
              >
                ALONG
              </Text>
            </View>
            <View style={[styles.headerTools, width <= 350 && { gap: 4 }]}>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Camera preview"
                onPress={() => setPlaceholder("Camera preview")}
                style={[styles.camera, width <= 350 && { width: 44 }]}
              >
                <HomeSymbol name="camera" />
              </Pressable>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Friends"
                onPress={() => router.push("/friends")}
                style={({ pressed }) => [
                  styles.friends,
                  width <= 350 && { paddingHorizontal: 8 },
                  pressed && styles.pressed,
                ]}
              >
                <Image
                  source={navigationAssets.library}
                  style={styles.friendsArt}
                  accessible={false}
                />
                <Text
                  style={[
                    styles.friendsLabel,
                    width <= 350 && { fontSize: 15 },
                  ]}
                >
                  Friends
                </Text>
              </Pressable>
            </View>
          </View>
          <View
            style={[
              styles.body,
              { paddingHorizontal: gutter, paddingBottom: bottomPadding, gap },
            ]}
          >
            <View {...carousel.panHandlers} style={styles.sceneCard}>
              <View style={{ height: sceneHeight, overflow: "hidden" }}>
                <Image
                  source={sceneAssets.window}
                  accessibilityLabel="Room photograph"
                  style={{
                    position: "absolute",
                    width: 700 * roomScale,
                    height: 1244 * roomScale,
                    left: (sceneWidth - 700 * roomScale) / 2,
                    top: (sceneHeight - 1244 * roomScale) * 0.59,
                  }}
                />
                <View style={styles.previewBadge}>
                  <Text style={styles.previewLabel}>AR preview</Text>
                </View>
                {companions.map((id, index) => (
                  <HomeCompanion
                    key={id}
                    id={id}
                    index={index}
                    phase={carousel.phase}
                    layer={carousel.layers[index]}
                    selected={profile.companion === id}
                    sceneWidth={sceneWidth}
                    sceneHeight={sceneHeight}
                    onSelect={() => carousel.controller.choose(index)}
                  />
                ))}
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Expand scene"
                  onPress={() => setPlaceholder("Expand scene")}
                  style={styles.expand}
                >
                  <HomeSymbol name="expand" />
                </Pressable>
              </View>
              <View style={styles.companionControl}>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Previous companion"
                  onPress={() => carousel.controller.step(-1)}
                  style={styles.arrow}
                >
                  <HomeSymbol name="previous" />
                </Pressable>
                <View style={styles.caption}>
                  <Text style={styles.companionHint}>
                    Choose your companion
                  </Text>
                  <Text
                    accessibilityLiveRegion="polite"
                    style={styles.companionName}
                  >
                    {companion.name}
                  </Text>
                </View>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Next companion"
                  onPress={() => carousel.controller.step(1)}
                  style={styles.arrow}
                >
                  <HomeSymbol name="next" />
                </Pressable>
              </View>
            </View>
            <View
              style={[
                styles.actions,
                { gap: Math.max(6, Math.min(contentWidth * 0.02, 10)) },
              ]}
            >
              {actions.map((action) => (
                <Pressable
                  key={action.label}
                  accessibilityRole="button"
                  accessibilityLabel={action.label}
                  onPress={action.onPress}
                  style={({ pressed }) => [
                    styles.action,
                    action.style,
                    pressed && styles.pressed,
                  ]}
                >
                  <Image
                    source={action.image}
                    style={{
                      width: artSize,
                      height: artSize,
                      resizeMode: "contain",
                    }}
                    accessible={false}
                  />
                  <Text style={styles.actionLabel}>{action.label}</Text>
                </Pressable>
              ))}
            </View>
            <CloudSyncNotice />
            {storageError && (
              <Text accessibilityRole="alert" variant="small">
                {storageError}
              </Text>
            )}
          </View>
        </View>
      </ScrollView>
      <Modal
        visible={placeholder !== null}
        transparent
        animationType="fade"
        onRequestClose={() => setPlaceholder(null)}
      >
        <View style={styles.modalOverlay}>
          <View
            style={styles.modalCard}
            accessibilityViewIsModal
            onAccessibilityEscape={() => setPlaceholder(null)}
          >
            <Text variant="heading" accessibilityRole="header">
              {placeholder}
            </Text>
            <Text>Function not implemented yet. Come back later!</Text>
            <Button label="OK" onPress={() => setPlaceholder(null)} />
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.paper },
  scroll: { flexGrow: 1 },
  content: { width: "100%", maxWidth: 600, alignSelf: "center" },
  header: {
    minHeight: 60,
    paddingVertical: 4,
    paddingHorizontal: 20,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10,
  },
  compactHeader: { paddingHorizontal: 12, gap: 5 },
  brandGroup: { flexDirection: "row", alignItems: "center", gap: 9 },
  logo: { width: 46, height: 46, borderRadius: 8, resizeMode: "contain" },
  brand: {
    fontFamily: "Lora",
    fontSize: 30,
    lineHeight: 36,
    fontWeight: "500",
  },
  headerTools: { flexDirection: "row", alignItems: "center", gap: 7 },
  camera: {
    width: 46,
    height: 48,
    borderWidth: 1,
    borderColor: "#E2D8BF",
    borderRadius: 15,
    backgroundColor: colors.card,
    alignItems: "center",
    justifyContent: "center",
  },
  friends: {
    minHeight: 52,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderWidth: 1,
    borderColor: "#A69B83",
    borderRadius: 17,
    backgroundColor: colors.card,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 7,
  },
  friendsArt: { width: 26, height: 30, resizeMode: "contain" },
  friendsLabel: { fontSize: 17, lineHeight: 23, fontWeight: "600" },
  body: { paddingTop: 4 },
  sceneCard: {
    borderRadius: 22,
    borderWidth: 1,
    borderColor: "#E2D8BF",
    overflow: "hidden",
    backgroundColor: colors.card,
  },
  previewBadge: {
    position: "absolute",
    top: 8,
    left: 8,
    zIndex: HOME_SCENE_OVERLAY_Z,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 9,
    backgroundColor: "#FFFAF0F5",
  },
  previewLabel: { fontSize: 13, lineHeight: 17, fontWeight: "600" },
  petArt: { width: "100%", height: "100%", resizeMode: "contain" },
  petHitArea: {
    position: "absolute",
    left: "12%",
    right: "12%",
    top: "6%",
    bottom: "7%",
    borderRadius: 999,
  },
  petShadow: {
    position: "absolute",
    left: "24%",
    bottom: "5%",
    width: "52%",
    height: "6%",
    borderRadius: 999,
    opacity: 0.45,
    boxShadow: "0px 0px 4px rgba(55,41,23,0.2)",
  },
  expand: {
    position: "absolute",
    right: 9,
    bottom: 9,
    zIndex: HOME_SCENE_OVERLAY_Z,
    width: 46,
    height: 46,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "#C9C5AE",
    backgroundColor: "#FFFAF0F5",
    alignItems: "center",
    justifyContent: "center",
  },
  companionControl: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 4,
    paddingHorizontal: 9,
  },
  arrow: {
    height: 48,
    width: 48,
    alignItems: "center",
    justifyContent: "center",
  },
  caption: { flex: 1, alignItems: "center", gap: 2 },
  companionHint: { fontSize: 14, lineHeight: 17, fontWeight: "500" },
  companionName: {
    fontFamily: "LoraHomeCompanion",
    fontSize: 21,
    lineHeight: 25,
  },
  actions: { flexDirection: "row", alignItems: "stretch" },
  action: {
    flex: 1,
    minWidth: 0,
    alignItems: "center",
    justifyContent: "center",
    gap: 3,
    paddingTop: 8,
    paddingHorizontal: 3,
    paddingBottom: 9,
    borderWidth: 1,
    borderRadius: 18,
    boxShadow: "0px 3px 0px rgba(60,69,34,0.08)",
  },
  activities: { backgroundColor: "#E8EBD9", borderColor: "#CFCAAC" },
  invite: { backgroundColor: "#F7E7D1", borderColor: "#E2CDB0" },
  myDay: { backgroundColor: "#F5ECDA", borderColor: "#DDD1B6" },
  actionLabel: {
    fontFamily: "InterHomeAction",
    fontSize: 15,
    lineHeight: 18,
    textAlign: "center",
  },
  pressed: { opacity: 0.75 },
  modalOverlay: {
    flex: 1,
    backgroundColor: "#18211470",
    justifyContent: "center",
    alignItems: "center",
    padding: 24,
  },
  modalCard: {
    width: "100%",
    maxWidth: 360,
    padding: 24,
    gap: 18,
    borderRadius: 24,
    backgroundColor: colors.paper,
    borderWidth: 1,
    borderColor: colors.border,
  },
});
