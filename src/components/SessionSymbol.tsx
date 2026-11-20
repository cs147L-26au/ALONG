import { View } from "react-native";
import Svg, { Path } from "react-native-svg";
import { colors } from "../theme/theme";

// Original inline symbols copied from the current Figma code layer.
const paths = {
  settings:
    "M3 7h7m4 0h7M3 17h11m4 0h3 M14 7a2 2 0 1 1-4 0 2 2 0 0 1 4 0 M18 17a2 2 0 1 1-4 0 2 2 0 0 1 4 0",
  remaining:
    "M8 3h8M8 21h8M8 4c0 4 1 5 4 8-3 3-4 4-4 8m8-16c0 4-1 5-4 8 3 3 4 4 4 8",
  elapsed:
    "M20 13a8 8 0 1 1-16 0 8 8 0 1 1 16 0 M12 13l3-3m-5-8h4m-2 0v3m6 1 2-2",
  hidden:
    "M3 3l18 18M3 10c1.3-2 2.5-3 4-4m4-1c5 0 8 4 10 7-.7 1.4-1.6 2.5-2.6 3.5m-3.2 2.2c-5.2 2-10-1.9-12.2-5.7m7.2-1.8a2.6 2.6 0 0 0 3.6 3.6",
  quiet: "M4 9h4l5-5v16l-5-5H4z M17 10l4 4m0-4-4 4",
  occasional: "M4 5h16v11H10l-5 4v-4H4z M8 9h8m-8 3h5",
  request:
    "M4 5h16v11H10l-5 4v-4H4z M10 8a2 2 0 1 1 3 2c-1 .5-1 1-1 1.5m0 2h.01",
  plus: "M12 5v14M5 12h14",
  down: "M6 9l6 6 6-6",
};
export type SessionSymbolName = keyof typeof paths;
export function SessionSymbol({
  name,
  size = 24,
}: {
  name: SessionSymbolName;
  size?: number;
}) {
  return (
    <View
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    >
      <Svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        stroke={colors.text}
        strokeWidth={1.8}
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <Path d={paths[name]} />
      </Svg>
    </View>
  );
}
