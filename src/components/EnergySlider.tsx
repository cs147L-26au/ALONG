import Slider from "@react-native-community/slider";
import { useState } from "react";
import { Image, View } from "react-native";
import { navigationAssets } from "../theme/assets";
import { colors } from "../theme/theme";
export type EnergySliderProps = {
  value: number;
  description: string;
  onChange: (value: number) => void;
};
export function EnergySlider({
  value,
  description,
  onChange,
}: EnergySliderProps) {
  const [width, setWidth] = useState(0);
  return (
    <View
      onLayout={(event) => setWidth(event.nativeEvent.layout.width)}
      style={{ height: 48 }}
    >
      <Slider
        accessibilityLabel="Your energy"
        accessibilityValue={{ min: 0, max: 2, now: value, text: description }}
        tapToSeek
        minimumValue={0}
        maximumValue={2}
        step={1}
        value={value}
        onValueChange={onChange}
        minimumTrackTintColor="#B2BDA2"
        maximumTrackTintColor="#B2BDA2"
        thumbTintColor="transparent"
        thumbSize={48}
        style={{ width: "100%", height: 48 }}
      />
      <View
        pointerEvents="none"
        style={{
          position: "absolute",
          left: (Math.max(0, width - 48) * value) / 2,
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
        }}
      >
        <Image
          source={navigationAssets.energyPaw}
          style={{ width: 39, height: 39, resizeMode: "contain" }}
          accessible={false}
        />
      </View>
    </View>
  );
}
