import { View } from "react-native";
import { SvgXml } from "react-native-svg";
import type { Mood } from "../domain/journal";
// Native-safe copies of the original SVG files in assets/along/mood-*.svg.
const symbols = {
  "heavy": "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"26\" height=\"26\" viewBox=\"0 0 26 26\" fill=\"none\" stroke=\"#60472f\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke-width=\"1.45\"><circle fill=\"#d8d3d3\" cx=\"13\" cy=\"13\" r=\"10.6\"></circle><circle cx=\"8.5\" cy=\"11.5\" r=\".85\" fill=\"#60472f\"></circle><circle cx=\"17\" cy=\"11.5\" r=\".85\" fill=\"#60472f\"></circle><path d=\"M9 19 Q13 14 17 19\"></path></svg>",
  "mixed": "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"26\" height=\"26\" viewBox=\"0 0 26 26\" fill=\"none\" stroke=\"#60472f\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke-width=\"1.45\"><circle fill=\"#e8d9bf\" cx=\"13\" cy=\"13\" r=\"10.6\"></circle><circle cx=\"8.5\" cy=\"11.5\" r=\".85\" fill=\"#60472f\"></circle><circle cx=\"17\" cy=\"11.5\" r=\".85\" fill=\"#60472f\"></circle><path d=\"M8 17 Q11 14 13 17 T18 17\"></path></svg>",
  "calm": "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"26\" height=\"26\" viewBox=\"0 0 26 26\" fill=\"none\" stroke=\"#60472f\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke-width=\"1.45\"><circle fill=\"#e0e5c6\" cx=\"13\" cy=\"13\" r=\"10.6\"></circle><path d=\"M6 11q2 2 4 0m5 0q2 2 4 0\"></path><path d=\"M10 17 Q13 19 16 17\"></path></svg>",
  "bright": "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"26\" height=\"26\" viewBox=\"0 0 26 26\" fill=\"none\" stroke=\"#60472f\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke-width=\"1.45\"><circle fill=\"#ffda94\" cx=\"13\" cy=\"13\" r=\"10.6\"></circle><circle cx=\"8.5\" cy=\"11.5\" r=\".85\" fill=\"#60472f\"></circle><circle cx=\"17\" cy=\"11.5\" r=\".85\" fill=\"#60472f\"></circle><path d=\"M8 16 Q13 23 18 16\"></path></svg>"
};
export function MoodIcon({ mood, size = 24 }: { mood: Mood; size?: number }) {
  return <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants"><SvgXml xml={symbols[mood]} width={size} height={size} /></View>;
}
