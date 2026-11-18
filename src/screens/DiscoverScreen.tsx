import Slider from "@react-native-community/slider";
import { useRouter } from "expo-router";
import {
  Image,
  Pressable,
  StyleSheet,
  View,
  type ImageURISource,
} from "react-native";

import { ActivityCard } from "../components/ActivityCard";
import { Button, Icon, Page, Text } from "../components/ui";
import {
  activityById,
  energies,
  type ActivityId,
  type Energy,
} from "../data/activities";
import { useAlong } from "../state/AlongProvider";
import { companionAssets, navigationAssets } from "../theme/assets";
import { colors } from "../theme/theme";

// Slider accepts a static image module at runtime and resolves it on native.
const energyThumb = navigationAssets.energyPaw as unknown as ImageURISource;

const energyLabels: Record<Energy, string> = {
  low: "Low",
  medium: "Medium",
  high: "High",
};
const energyDescriptions: Record<Energy, string> = {
  low: "Still and restful",
  medium: "Gentle movement or focus",
  high: "More active or involved",
};

export default function DiscoverScreen() {
  const router = useRouter();
  const { profile, energy, setEnergy, suggestions, refresh, undo } = useAlong();

  return (
    <Page
      title="Choose an activity"
      back={() => (router.canGoBack() ? router.back() : router.dismissTo("/"))}
      home={() => router.dismissTo("/")}
    >
      <View style={styles.content}>
        <View style={styles.toolbar}>
          <Button
            secondary
            label="History"
            onPress={() => router.push("/discover/history")}
            icon={<Icon name="history" size={21} />}
            style={styles.toolbarButton}
          />
          <Button
            secondary
            label="Library"
            onPress={() => router.push("/discover/library")}
            icon={<Icon name="library" size={21} />}
            style={styles.toolbarButton}
          />
        </View>
        <View style={styles.energyPanel}>
          <View style={styles.energyIntro}>
            <View style={styles.introCopy}>
              <Text variant="heading" accessibilityRole="header">
                How is your energy today?
              </Text>
              <View style={styles.description}>
                <Text>{energyDescriptions[energy]}</Text>
              </View>
            </View>
            <Image
              accessible={false}
              resizeMode="contain"
              source={companionAssets[profile.companion].energy[energy]}
              style={styles.companion}
            />
          </View>
          <Slider
            accessibilityLabel="Energy"
            accessibilityValue={{ text: energyLabels[energy] }}
            tapToSeek
            minimumValue={0}
            maximumValue={2}
            step={1}
            value={energies.indexOf(energy)}
            onValueChange={(value) => setEnergy(energies[Math.round(value)])}
            minimumTrackTintColor={colors.primary}
            maximumTrackTintColor={colors.border}
            thumbImage={energyThumb}
            thumbSize={36}
            style={styles.slider}
          />
          <View style={styles.actions}>
            {energies.map((level) => (
              <Pressable
                key={level}
                accessibilityRole="button"
                accessibilityState={{ selected: energy === level }}
                onPress={() => setEnergy(level)}
                style={[
                  styles.energyLabel,
                  level === energy && styles.selected,
                ]}
              >
                <Text style={level === energy && styles.selectedText}>
                  {energyLabels[level]}
                </Text>
              </Pressable>
            ))}
          </View>
        </View>

        <Text variant="heading" accessibilityRole="header">
          Suggestions
        </Text>
        <View style={styles.cards}>
          {suggestions.current[energy].map((id) => {
            const activity = activityById[id as ActivityId];
            return (
              <ActivityCard
                key={id}
                activity={activity}
                onPress={() =>
                  router.push({ pathname: "/activity/[id]", params: { id } })
                }
              />
            );
          })}
        </View>
        <View style={styles.toolbar}>
          <Button
            secondary
            label="Refresh"
            onPress={refresh}
            icon={<Icon name="refresh" />}
            style={styles.toolbarButton}
          />
          <Button
            secondary
            label="Undo"
            onPress={undo}
            icon={<Icon name="undo" />}
            disabled={!suggestions.previous[energy]}
            style={styles.toolbarButton}
          />
        </View>
      </View>
    </Page>
  );
}

const styles = StyleSheet.create({
  content: { gap: 16 },
  actions: { flexDirection: "row", gap: 4 },
  energyPanel: {
    backgroundColor: colors.card,
    borderColor: colors.border,
    borderWidth: 1,
    borderRadius: 24,
    padding: 14,
  },
  energyIntro: { flexDirection: "row", alignItems: "center", gap: 8 },
  introCopy: { flex: 1, gap: 8 },
  description: {
    alignSelf: "flex-start",
    backgroundColor: colors.sage,
    borderRadius: 16,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  companion: { width: 90, height: 90 },
  slider: { width: "100%", minHeight: 48 },
  energyLabel: {
    flex: 1,
    minHeight: 48,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 16,
  },
  selected: { backgroundColor: colors.sage },
  selectedText: { color: colors.primary, fontWeight: "700" },
  cards: { gap: 10 },
  toolbar: { flexDirection: "row", flexWrap: "wrap", gap: 10 },
  toolbarButton: { flexGrow: 1 },
});
