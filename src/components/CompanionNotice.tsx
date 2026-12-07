import type { RefObject } from "react";
import { Image, Modal, Pressable, StyleSheet, View, type HostInstance } from "react-native";
import type { Friend } from "../data/companions";
import { colors, shared } from "../theme/theme";
import { Button, Text } from "./ui";

export function CompanionNotice({ friend, onDismiss, onSee, titleRef, onShow, onClosed }: {
  friend: Friend;
  onDismiss: () => void;
  onSee: () => void;
  titleRef: RefObject<HostInstance | null>;
  onShow: () => void;
  onClosed: () => void;
}) {
  return (
    <Modal visible transparent animationType="fade" onRequestClose={onDismiss} onShow={onShow} onDismiss={onClosed}>
      <View style={styles.overlay}>
        <View accessibilityViewIsModal onAccessibilityEscape={onDismiss} style={[shared.card, styles.dialog]}>
          <Pressable accessibilityRole="button" accessibilityLabel="Close new companion"
            onPress={onDismiss} style={styles.close}>
            <Text style={{ fontSize: 26, lineHeight: 30 }}>×</Text>
          </Pressable>
          <Text ref={node => { titleRef.current = node; }} accessible variant="heading" accessibilityRole="header">New companion!</Text>
          <Image source={friend.body} accessible={false} style={styles.art} />
          <Text>You unlocked {friend.name}.</Text>
          <Button label="See the new friend" onPress={onSee} />
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1, justifyContent: "center", alignItems: "center",
    padding: 24, backgroundColor: "#18211470",
  },
  dialog: { width: "100%", maxWidth: 380, gap: 10, alignItems: "center", paddingTop: 26 },
  art: { width: 130, height: 130, resizeMode: "contain" },
  close: { position: "absolute", width: 44, height: 44, right: 4, top: 4,
    alignItems: "center", justifyContent: "center", zIndex: 1, backgroundColor: colors.card, borderRadius: 22 },
});
