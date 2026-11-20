import { Image, StyleSheet, View } from "react-native";
import { navigationAssets } from "../theme/assets";
import { colors } from "../theme/theme";

// Render the rail and thumb together so native slider drawing cannot cover the paw.
export function EnergySliderArtwork({
  value,
  width,
}: {
  value: number;
  width: number;
}) {
  return (
    <View
      pointerEvents="none"
      accessible={false}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={styles.layer}
    >
      <View style={styles.rail} />
      <View
        testID="energy-paw"
        style={[styles.thumb, { left: (Math.max(0, width - 48) * value) / 2 }]}
      >
        <Image
          source={navigationAssets.energyPaw}
          style={styles.paw}
          accessible={false}
        />
      </View>
    </View>
  );
}
const styles = StyleSheet.create({
  layer: {
    position: "absolute",
    left: 0,
    right: 0,
    top: 0,
    bottom: 0,
    zIndex: 2,
    elevation: 2,
  },
  rail: {
    position: "absolute",
    left: 24,
    right: 24,
    top: 20,
    height: 8,
    borderRadius: 8,
    backgroundColor: "#B2BDA2",
    zIndex: 0,
  },
  thumb: {
    position: "absolute",
    top: 0,
    width: 48,
    height: 48,
    borderRadius: 24,
    borderWidth: 1.5,
    borderColor: "#634830",
    backgroundColor: colors.card,
    alignItems: "center",
    justifyContent: "center",
    boxShadow: "0px 3px 0px #63483022",
    zIndex: 1,
    elevation: 1,
  },
  paw: { width: 39, height: 39, resizeMode: "contain" },
});
