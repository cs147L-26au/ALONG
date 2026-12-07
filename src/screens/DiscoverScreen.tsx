import { useRef, useState, type ComponentRef } from "react";
import { EnergyDescription } from "../components/EnergyDescription";
import { EnergySlider } from "../components/EnergySlider";
import { useRouter } from "expo-router";
import { Image, Pressable, StyleSheet, useWindowDimensions, View } from "react-native";
import { ActivityCard } from "../components/ActivityCard";
import { DiscoveryNavigation } from "../components/DiscoveryNavigation";
import { DiscoverySymbol } from "../components/DiscoverySymbol";
import { Page, Text } from "../components/ui";
import {
  activityById,
  energies,
  type ActivityId,
  type Energy,
} from "../data/activities";
import { announceAccessibility, focusAccessibility } from "../hooks/useAccessibilityFocus";
import { useAlong } from "../state/AlongProvider";
import { companionAssets } from "../theme/assets";
import { colors } from "../theme/theme";
const labels: Record<Energy, string> = {
  low: "Low",
  medium: "Medium",
  high: "High",
};
const descriptions: Record<Energy, string> = {
  low: "Still and restful",
  medium: "Gentle movement or focus",
  high: "More active or involved",
};
const energyDescriptions = energies.map(
  (level) => `${labels[level]} · ${descriptions[level]}`,
);
const suggestionGap = 8;

export default function DiscoverScreen() {
  const router = useRouter();
  const { profile, energy, setEnergy, suggestions, refresh, undo } = useAlong();
  const refreshControl = useRef<ComponentRef<typeof Pressable>>(null);
  const { fontScale } = useWindowDimensions();
  const [viewportHeight, setViewportHeight] = useState(0);
  const [suggestionsTop, setSuggestionsTop] = useState(0);
  const ids = suggestions.current[energy];
  const count = ids.length;
  // Reserve two title lines, the duration, and the card's padding at the current type size.
  const minCardHeight = Math.ceil((2 * 23 + 21) * Math.max(1, fontScale) + 21);
  // Leave the same 20 pt bottom inset as the scroll content.
  const availableHeight = viewportHeight - suggestionsTop - 20 - (count - 1) * suggestionGap;
  const cardHeight = Math.max(minCardHeight, Math.floor(availableHeight / Math.max(1, count)));
  return (
    <Page
      header={<DiscoveryNavigation collections />}
      onViewportLayout={event => setViewportHeight(event.nativeEvent.layout.height)}
      contentStyle={{ paddingTop: 6, gap: 14 }}
    >
      <Text accessibilityRole="header" variant="title" style={styles.title}>
        Choose an activity
      </Text>
      <View style={styles.energyPanel}>
        <View style={styles.intro}>
          <View style={{ flex: 1 }}>
            <Text variant="small">Your energy</Text>
            <EnergyDescription
              choices={energyDescriptions}
              selected={energies.indexOf(energy)}
            />
          </View>
          <Image
            source={companionAssets[profile.companion].energy[energy]}
            style={styles.companion}
            accessible={false}
          />
        </View>
        <EnergySlider
          value={energies.indexOf(energy)}
          description={`${labels[energy]} · ${descriptions[energy]}`}
          onChange={(value) => setEnergy(energies[Math.round(value)])}
        />
        <View style={styles.labels}>
          {energies.map((level) => (
            <Pressable
              key={level}
              accessibilityRole="button"
              accessibilityLabel={`${labels[level]} energy`}
              accessibilityState={{ selected: level === energy }}
              aria-pressed={level === energy}
              onPress={() => setEnergy(level)}
              style={styles.energyLabel}
            >
              <Text
                style={[
                  styles.level,
                  level === energy && { fontWeight: "700", color: colors.text },
                ]}
              >
                {labels[level]}
              </Text>
            </Pressable>
          ))}
        </View>
      </View>
      <View style={styles.section}>
        <Text
          variant="heading"
          accessibilityRole="header"
          style={{ fontSize: 20, lineHeight: 26 }}
        >
          Suggestions
        </Text>
        <View style={styles.tools}>
          {suggestions.previous[energy] && (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Undo refresh"
              onPress={() => {
                undo();
                requestAnimationFrame(() => {
                  focusAccessibility(refreshControl.current);
                  announceAccessibility("Previous suggestions restored.");
                });
              }}
              style={styles.undo}
            >
              <DiscoverySymbol name="undo" size={21} />
              <Text style={{ fontSize: 14, fontWeight: "600" }}>Undo</Text>
            </Pressable>
          )}
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Refresh suggestions"
            ref={refreshControl}
            onPress={() => {
              refresh();
              announceAccessibility("Suggestions refreshed.");
            }}
            style={styles.refresh}
          >
            <DiscoverySymbol name="refresh" />
          </Pressable>
        </View>
      </View>
      <View
        style={{ gap: suggestionGap }}
        onLayout={event => setSuggestionsTop(event.nativeEvent.layout.y)}
      >
        {ids.map((id) => (
          <ActivityCard
            cardHeight={cardHeight}
            key={id}
            activity={activityById[id as ActivityId]}
            onPress={() =>
              router.push({ pathname: "/activity/[id]", params: { id } })
            }
          />
        ))}
      </View>
    </Page>
  );
}
const styles = StyleSheet.create({
  title: { fontSize: 28, lineHeight: 35 },
  energyPanel: {
    backgroundColor: "#E8ECDD",
    borderColor: "#C7D0B9",
    borderWidth: 1,
    borderRadius: 20,
    paddingHorizontal: 15,
    paddingTop: 9,
    paddingBottom: 6,
    gap: 1,
  },
  intro: { flexDirection: "row", alignItems: "center", gap: 10, minHeight: 54 },
  companion: { width: 48, height: 48, resizeMode: "contain" },
  labels: { flexDirection: "row", justifyContent: "space-between" },
  energyLabel: {
    minWidth: 48,
    minHeight: 30,
    alignItems: "center",
    justifyContent: "center",
  },
  level: { fontSize: 14, lineHeight: 20, color: colors.muted },
  section: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
    marginBottom: -8,
  },
  tools: { flexDirection: "row", alignItems: "center", gap: 5 },
  undo: {
    minHeight: 44,
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
    paddingHorizontal: 6,
  },
  refresh: {
    width: 44,
    height: 44,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.card,
    alignItems: "center",
    justifyContent: "center",
  },
});
