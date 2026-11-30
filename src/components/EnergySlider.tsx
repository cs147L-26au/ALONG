import { useEffect, useRef, useState } from "react";
import { View, type GestureResponderEvent } from "react-native";
import {
  clampEnergyPosition,
  energyPositionAt,
  snapEnergy,
} from "../domain/energy";
import { EnergySliderArtwork } from "./EnergySliderArtwork";
export type EnergySliderProps = {
  value: number;
  description: string;
  accessibilityLabel?: string;
  onChange: (value: number) => void;
};
export function EnergySlider({
  value,
  description,
  accessibilityLabel = "Your energy",
  onChange,
}: EnergySliderProps) {
  const [width, setWidth] = useState(0);
  const [position, setPosition] = useState(value);
  const dragging = useRef(false);
  const latest = useRef(value);
  const display = (next: number) => {
    latest.current = next;
    setPosition(next);
  };
  useEffect(() => {
    if (!dragging.current) {
      latest.current = value;
      setPosition(value);
    }
  }, [value]);
  const move = (event: GestureResponderEvent) => {
    const next = energyPositionAt(event.nativeEvent.locationX, width);
    display(next);
    onChange(snapEnergy(next));
  };
  const settle = () => {
    dragging.current = false;
    const snapped = snapEnergy(latest.current);
    display(snapped);
    onChange(snapped);
  };
  return (
    <View
      accessible
      accessibilityRole="adjustable"
      accessibilityLabel={accessibilityLabel}
      accessibilityValue={{ min: 0, max: 2, now: value, text: description }}
      accessibilityActions={[{ name: "increment" }, { name: "decrement" }]}
      onAccessibilityAction={(event) => {
        if (
          event.nativeEvent.actionName !== "increment" &&
          event.nativeEvent.actionName !== "decrement"
        )
          return;
        const next = snapEnergy(
          clampEnergyPosition(
            value + (event.nativeEvent.actionName === "increment" ? 1 : -1),
          ),
        );
        display(next);
        onChange(next);
      }}
      onLayout={(event) => setWidth(event.nativeEvent.layout.width)}
      onStartShouldSetResponder={() => width > 48}
      onMoveShouldSetResponder={() => width > 48}
      onResponderGrant={(event) => {
        dragging.current = true;
        move(event);
      }}
      onResponderMove={move}
      onResponderRelease={(event) => {
        move(event);
        settle();
      }}
      onResponderTerminate={settle}
      onResponderTerminationRequest={() => false}
      style={{ height: 48, position: "relative" }}
    >
      <EnergySliderArtwork width={width} value={position} />
    </View>
  );
}
