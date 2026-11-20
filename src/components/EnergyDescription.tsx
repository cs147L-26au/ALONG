import { useState } from "react";
import { StyleSheet, useWindowDimensions, View } from "react-native";
import { Text } from "./ui";

// Measure every choice at the same width before selection can change its height.
export function EnergyDescription({
  choices,
  selected,
}: {
  choices: readonly string[];
  selected: number;
}) {
  const { fontScale } = useWindowDimensions();
  const [width, setWidth] = useState(0);
  const key = `${width}:${fontScale}`;
  const [measured, setMeasured] = useState<Record<string, number>>({});
  const minHeight = Math.max(
    44 * fontScale,
    ...choices.map((_, index) => measured[`${key}:${index}`] ?? 0),
  );
  return (
    <View
      testID="energy-description"
      onLayout={(event) => setWidth(event.nativeEvent.layout.width)}
      style={{ minHeight }}
    >
      {choices.map((choice, index) => (
        <Text
          key={`${key}:${index}`}
          accessible={false}
          accessibilityElementsHidden
          importantForAccessibility="no-hide-descendants"
          aria-hidden
          pointerEvents="none"
          onLayout={(event) => {
            const height = event.nativeEvent.layout.height;
            const id = `${key}:${index}`;
            setMeasured((previous) =>
              previous[id] === height
                ? previous
                : { ...previous, [id]: height },
            );
          }}
          style={[styles.description, styles.measure]}
        >
          {choice}
        </Text>
      ))}
      <Text style={styles.description}>{choices[selected]}</Text>
    </View>
  );
}
const styles = StyleSheet.create({
  description: { fontSize: 16, lineHeight: 22, fontWeight: "600" },
  measure: { position: "absolute", left: 0, right: 0, top: 0, opacity: 0 },
});
