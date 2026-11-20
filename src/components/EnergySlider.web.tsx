import { createElement, useState, type ChangeEvent } from "react";
import { Image, View } from "react-native";
import { navigationAssets } from "../theme/assets";
import type { EnergySliderProps } from "./EnergySlider";
export function EnergySlider({
  value,
  description,
  onChange,
}: EnergySliderProps) {
  const [width, setWidth] = useState(0);
  const thumb =
    "width:48px;height:48px;box-sizing:border-box;border:0;border-radius:50%;background:transparent;";
  const css = `.along-energy-range{appearance:none;display:block;width:100%;height:48px;margin:0;background:transparent;cursor:grab;touch-action:pan-y}.along-energy-range::-webkit-slider-runnable-track{height:8px;border-radius:8px;background:#B2BDA2}.along-energy-range::-webkit-slider-thumb{appearance:none;margin-top:-20px;${thumb}}.along-energy-range::-moz-range-track{height:8px;border-radius:8px;background:#B2BDA2}.along-energy-range::-moz-range-thumb{${thumb}}.along-energy-range:focus-visible{outline:2px solid #405439;outline-offset:3px;border-radius:24px}`;
  return createElement(
    View,
    {
      onLayout: (event) => setWidth(event.nativeEvent.layout.width),
      style: { height: 48 },
    },
    createElement("style", null, css),
    createElement("input", {
      className: "along-energy-range",
      type: "range",
      min: 0,
      max: 2,
      step: 1,
      value,
      "aria-label": "Your energy",
      "aria-valuemin": 0,
      "aria-valuemax": 2,
      "aria-valuenow": value,
      "aria-valuetext": description,
      onChange: (event: ChangeEvent<HTMLInputElement>) =>
        onChange(Number(event.target.value)),
    }),
    createElement(
      View,
      {
        pointerEvents: "none",
        style: {
          position: "absolute",
          left: (Math.max(0, width - 48) * value) / 2,
          top: 0,
          width: 48,
          height: 48,
          borderRadius: 24,
          borderWidth: 1.5,
          borderColor: "#634830",
          backgroundColor: "#FFFBF2",
          alignItems: "center",
          justifyContent: "center",
          boxShadow: "0px 3px 0px #63483022",
        },
      },
      createElement(Image, {
        source: navigationAssets.energyPaw,
        style: { width: 39, height: 39, resizeMode: "contain" },
        accessible: false,
      }),
    ),
  );
}
