import { Modal, StyleSheet, View } from "react-native";
import { colors, shared } from "../theme/theme";
import { Button, Text } from "./ui";
export function CompanionNotice({
  visible,
  onDismiss,
}: {
  visible: boolean;
  onDismiss: () => void;
}) {
  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onDismiss}
    >
      <View style={styles.overlay}>
        <View
          accessibilityViewIsModal
          onAccessibilityEscape={onDismiss}
          style={[shared.card, styles.dialog]}
        >
          <Text variant="heading" accessibilityRole="header">
            New companion
          </Text>
          <Text>New companion under construction. Come back later!</Text>
          <Button label="OK" onPress={onDismiss} />
        </View>
      </View>
    </Modal>
  );
}
const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 24,
    backgroundColor: "#18211470",
  },
  dialog: { width: "100%", maxWidth: 380, gap: 18 },
});
