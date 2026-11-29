import { useRouter } from "expo-router";
import { useState } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import { ActivityCard } from "../components/ActivityCard";
import { DiscoveryNavigation } from "../components/DiscoveryNavigation";
import { DiscoverySymbol } from "../components/DiscoverySymbol";
import { Page, Text } from "../components/ui";
import { filterCatalog, type ActivityFilter } from "../domain/customActivities";
import { useAlong } from "../state/AlongProvider";
import { colors } from "../theme/theme";
type Filter = ActivityFilter;
const filters = [
  { key: "low", label: "Low energy" },
  { key: "medium", label: "Medium energy" },
  { key: "high", label: "High energy" },
  { key: "all", label: "All activities" },
  { key: "custom", label: "Customized activities" },
] as const;
export default function LibraryScreen() {
  const router = useRouter();
  const { energy, catalog } = useAlong();
  const [filter, setFilter] = useState<Filter>(energy);
  const [open, setOpen] = useState(false);
  const visible = filterCatalog(catalog, filter);
  return (
    <Page
      header={<DiscoveryNavigation />}
      contentStyle={{ paddingTop: 6, gap: 14 }}
    >
      <Text
        variant="title"
        accessibilityRole="header"
        style={{ fontSize: 28, lineHeight: 35 }}
      >
        Activity library
      </Text>
      <View style={styles.toolbar}>
        <View style={{ position: "relative", flexShrink: 1, zIndex: 10 }}>
          <Pressable
            accessibilityRole="combobox"
            accessibilityLabel="Show activities"
            accessibilityState={{ expanded: open }}
            aria-expanded={open}
            accessibilityValue={{
              text: filters.find((f) => f.key === filter)!.label,
            }}
            onPress={() => setOpen((v) => !v)}
            style={styles.filter}
          >
            <DiscoverySymbol name="filter" size={20} />
            <Text style={{ fontWeight: "600" }}>
              {filters.find((f) => f.key === filter)!.label}
            </Text>
            <DiscoverySymbol name="down" size={16} />
          </Pressable>
          {open && (
            <View
              accessibilityRole="radiogroup"
              accessibilityLabel="Activity filter"
              style={styles.options}
              onAccessibilityEscape={() => setOpen(false)}
            >
              {filters.map((f) => (
                <Pressable
                  key={f.key}
                  accessibilityRole="radio"
                  accessibilityLabel={f.label}
                  accessibilityState={{ checked: filter === f.key }}
                  aria-checked={filter === f.key}
                  onPress={() => {
                    setFilter(f.key);
                    setOpen(false);
                  }}
                  style={[
                    styles.option,
                    filter === f.key && { backgroundColor: colors.sage },
                  ]}
                >
                  <Text>{f.label}</Text>
                </Pressable>
              ))}
            </View>
          )}
        </View>
        <Text
          variant="small"
          accessibilityLiveRegion="polite"
          aria-live="polite"
        >
          {visible.length} {visible.length === 1 ? "activity" : "activities"}
        </Text>
      </View>
      <Text variant="small">
        {filter === "custom" ? "Activities you’ve invited your companion to do." : "Pick from any level that feels manageable today."}
      </Text>
      <View style={{ gap: 8 }}>
        {visible.length === 0 && <Text variant="small">No customized activities yet. Invite your companion to create one.</Text>}
        {visible.map((activity) => (
          <ActivityCard
            compact
            mixedEnergy={filter === "all"}
            key={activity.id}
            activity={activity}
            onPress={() =>
              router.push({
                pathname: "/activity/[id]",
                params: { id: activity.id },
              })
            }
          />
        ))}
      </View>
    </Page>
  );
}
const styles = StyleSheet.create({
  toolbar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
    zIndex: 10,
  },
  filter: {
    flexDirection: "row",
    gap: 9,
    alignItems: "center",
    minHeight: 44,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 14,
    backgroundColor: colors.sage,
    borderWidth: 1,
    borderColor: "#9CA990",
  },
  options: {
    position: "absolute",
    top: 51,
    left: 0,
    minWidth: 210,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 14,
    padding: 4,
    boxShadow: "0px 4px 12px #26302022",
  },
  option: {
    minHeight: 48,
    padding: 10,
    borderRadius: 10,
    justifyContent: "center",
  },
});
