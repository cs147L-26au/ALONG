import { StyleSheet } from "react-native";

export const colors = {
  paper: "#F7F1E3",
  card: "#FFFBF2",
  text: "#35452F",
  primary: "#405439",
  muted: "#625947",
  border: "#DDD2B9",
  sage: "#E4E8D5",
  peach: "#F6E7D1",
  danger: "#823D27",
};

// Keep camera controls legible while revealing the scene behind their fill.
export const sceneControlFill = "#FFFBF2BF";

export const shared = StyleSheet.create({
  card: {
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 24,
    padding: 18,
  },
  row: { flexDirection: "row", alignItems: "center", gap: 12 },
  stack: { gap: 16 },
});
