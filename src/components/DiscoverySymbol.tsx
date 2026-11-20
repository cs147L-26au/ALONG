import { SvgXml } from "react-native-svg";
import { colors } from "../theme/theme";
// Original inline symbols from the current Figma prototype, without redrawing.
const symbols = {
  home: '<path d="m3 11 9-8 9 8M5 10v10h5v-6h4v6h5V10"/>',
  back: '<path d="m13 5-7 7 7 7m-7-7h15"/>',
  library:
    '<path d="M3 5.5c3-.8 6-.3 9 1.5 3-1.8 6-2.3 9-1.5v13c-3-.8-6-.3-9 1.5-3-1.8-6-2.3-9-1.5zM12 7v13"/>',
  history:
    '<path d="M3 5v5h5M3.6 9a8.6 8.6 0 1 1 .1 6"/><path d="M12 7v5l3 2"/>',
  refresh:
    '<path d="M20 10a8 8 0 0 0-14-3L3.8 9M4 14a8 8 0 0 0 14 3l2.2-2M4 4v5h5m11 11v-5h-5"/>',
  undo: '<path d="m8 4-5 5 5 5M4 9h9a7 7 0 0 1 0 14" transform="translate(0 -1)"/>',
  "paw-bookmark":
    '<path class="bookmark-paper" d="M6 2.4h12a1.6 1.6 0 0 1 1.6 1.6v17.1l-7.6-4.3-7.6 4.3V4A1.6 1.6 0 0 1 6 2.4Z"/><g class="bookmark-paw" stroke="none"><ellipse cx="7.9" cy="9.1" rx="1.05" ry="1.4" transform="rotate(-25 7.9 9.1)"/><ellipse cx="10.5" cy="7.1" rx="1.1" ry="1.45"/><ellipse cx="13.5" cy="7.1" rx="1.1" ry="1.45"/><ellipse cx="16.1" cy="9.1" rx="1.05" ry="1.4" transform="rotate(25 16.1 9.1)"/><path d="M9.4 11.4c.9-1.6 1.6-2.1 2.6-2.1s1.8.5 2.6 2.1c1.4 2.2.4 3.5-1.4 3l-1.2-.3-1.2.3c-1.8.5-2.8-.8-1.4-3Z"/></g>',
  "puppy-clock":
    '<path class="clock-ears" d="M7.5 5.4C5.4 4.7 2.8 7.1 1.5 10.3.5 12.7.5 15.3 2 16.1c1.4.8 3.6-.9 4.6-3.3ZM16.5 5.4c2.1-.7 4.7 1.7 6 4.9 1 2.4 1 5-.5 5.8-1.4.8-3.6-.9-4.6-3.3Z"/><circle class="clock-face" cx="12" cy="12.7" r="7.8"/><path d="M12 8.4v4.4l3.3 2.1"/>',
  clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7v5l3 2"/>',
  filter: '<path d="M4 7h16M7 12h10m-7 5h4"/>',
  down: '<path d="m6 9 6 6 6-6"/>',
} as const;
export function DiscoverySymbol({
  name,
  size = 24,
  selected = false,
}: {
  name: keyof typeof symbols;
  size?: number;
  selected?: boolean;
}) {
  const color = selected ? colors.primary : colors.text;
  const body = symbols[name]
    .replace(
      'class="bookmark-paper"',
      'fill="' + (selected ? colors.primary : "none") + '"',
    )
    .replace(
      'class="bookmark-paw"',
      'fill="' + (selected ? colors.card : "#634830") + '"',
    )
    .replace('class="clock-ears"', 'fill="#D99A51"')
    .replace('class="clock-face"', 'fill="' + colors.card + '"');
  return (
    <SvgXml
      width={size}
      height={size}
      xml={
        '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="' +
        color +
        '" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">' +
        body +
        "</svg>"
      }
    />
  );
}
