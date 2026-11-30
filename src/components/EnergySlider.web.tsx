import {
  createElement,
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type KeyboardEvent,
} from "react";
import { clampEnergyPosition, snapEnergy } from "../domain/energy";
import { View } from "react-native";
import { EnergySliderArtwork } from "./EnergySliderArtwork";
import type { EnergySliderProps } from "./EnergySlider";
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
  const settle = () => {
    dragging.current = false;
    const next = snapEnergy(latest.current);
    display(next);
    onChange(next);
  };
  const thumb =
    "width:48px;height:48px;box-sizing:border-box;border:0;border-radius:50%;background:transparent;";
  const css = `.along-energy-range{appearance:none;position:relative;z-index:0;display:block;width:100%;height:48px;margin:0;background:transparent;cursor:grab;touch-action:pan-y}.along-energy-range::-webkit-slider-runnable-track{height:8px;border-radius:8px;background:transparent}.along-energy-range::-webkit-slider-thumb{appearance:none;margin-top:-20px;${thumb}}.along-energy-range::-moz-range-track{height:8px;border-radius:8px;background:transparent}.along-energy-range::-moz-range-thumb{${thumb}}.along-energy-range:focus-visible{outline:2px solid #405439;outline-offset:3px;border-radius:24px}`;
  return createElement(
    View,
    {
      onLayout: (event) => setWidth(event.nativeEvent.layout.width),
      style: { height: 48, position: "relative" },
    },
    createElement("style", null, css),
    createElement("input", {
      className: "along-energy-range",
      type: "range",
      min: 0,
      max: 2,
      step: "any",
      value: position,
      "aria-label": accessibilityLabel,
      "aria-valuemin": 0,
      "aria-valuemax": 2,
      "aria-valuenow": value,
      "aria-valuetext": description,
      onPointerDown: () => {
        dragging.current = true;
      },
      onPointerUp: settle,
      onPointerCancel: settle,
      onBlur: () => {
        if (dragging.current) settle();
      },
      onKeyDown: (event: KeyboardEvent<HTMLInputElement>) => {
        const direction =
          event.key === "ArrowRight" ||
          event.key === "ArrowUp" ||
          event.key === "PageUp"
            ? 1
            : event.key === "ArrowLeft" ||
                event.key === "ArrowDown" ||
                event.key === "PageDown"
              ? -1
              : 0;
        if (!direction && event.key !== "Home" && event.key !== "End") return;
        event.preventDefault();
        const next =
          event.key === "Home"
            ? 0
            : event.key === "End"
              ? 2
              : snapEnergy(value + direction);
        display(next);
        onChange(next);
      },
      onChange: (event: ChangeEvent<HTMLInputElement>) => {
        const next = clampEnergyPosition(Number(event.target.value));
        display(next);
        onChange(snapEnergy(next));
      },
    }),
    createElement(EnergySliderArtwork, { width, value: position }),
  );
}
