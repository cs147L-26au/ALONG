import { View } from "react-native";
import { SvgXml } from "react-native-svg";
import { colors } from "../theme/theme";
// Complete original SVG markup from the running prototype's three suggestion chips.
const symbols = [
  "<svg viewBox=\"0 0 24 24\" aria-hidden=\"true\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M4 9h12v4a6 6 0 0 1-12 0zm12 1h2a3 3 0 0 1 0 6h-2M3 21h16M8 3v3m4-3v3\"></path></svg>",
  "<svg viewBox=\"0 0 24 24\" aria-hidden=\"true\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M4 20c1-6 6-12 13-15M6 16C2 9 10 4 20 3c0 9-4 17-13 13\"></path></svg>",
  "<svg viewBox=\"0 0 24 24\" aria-hidden=\"true\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M12 6c-3-2-6-2-10-1v14c4-1 7-1 10 1 3-2 6-2 10-1V5c-4-1-7-1-10 1zm0 0v14\"></path></svg>"
];
export function InviteIdeaIcon({ index }: { index: number }) {
  return <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants"><SvgXml xml={symbols[index].replace(' aria-hidden="true"', "")} width={18} height={18} color={colors.text} /></View>;
}
