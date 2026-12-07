import { useCallback, useRef, useState, type ComponentRef } from "react";
import { useFocusEffect, useRouter } from "expo-router";
import { BackHandler, Image, Platform, StyleSheet, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { CompanionNotice } from "../components/CompanionNotice";
import { friendById } from "../data/companions";
import { Button, Page, Text } from "../components/ui";
import { type ActivityId } from "../data/activities";
import { useAccessibilityFocus } from "../hooks/useAccessibilityFocus";
import { rewardForSession } from "../domain/session";
import { useAlong } from "../state/AlongProvider";
import { companionAssets, navigationAssets } from "../theme/assets";
import { colors } from "../theme/theme";
const closing: Partial<Record<ActivityId, string>> = {
  read: "Mark your page if you’d like to come back to it.",
  collage: "Take a photo if you’d like to keep this arrangement.",
};
export default function ResultScreen() {
  const router = useRouter();
  const { height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const { session, profile, beginDiscovery, continueActivity, catalogById, completionSound, savedUnlockId, dismissFriendUnlock } = useAlong();
  const [notice, setNotice] = useState("");
  const resultTitle = useRef<ComponentRef<typeof Text>>(null);
  const completed = session?.status === "completed";
  const receipt = profile.pendingFriendUnlock;
  const friend = completed && receipt?.session.id === session.id && savedUnlockId === session.id
    ? friendById(receipt.friendId) : undefined;
  const unlockFocus = useAccessibilityFocus(!!friend, resultTitle);
  useFocusEffect(useCallback(() => {
    const back = Platform.OS === "android"
      ? BackHandler.addEventListener("hardwareBackPress", () => {
          completionSound.stop();
          return false;
        })
      : undefined;
    return () => {
      back?.remove();
      completionSound.stop();
    };
  }, [completionSound]));
  const goHome = () => {
    completionSound.stop();
    router.dismissTo("/");
  };
  if (!session)
    return (
      <Page title="Your activities" home={goHome}>
        <Button label="Back to home" onPress={goHome} />
      </Page>
    );
  const activity = catalogById[session.activityId];
  const companionId = session.companionId ?? profile.companion;
  const companion = companionAssets[companionId];
  const dismiss = () => dismissFriendUnlock(session.id);
  const continued = (session.continuationCount ?? 0) > 0;
  const picture =
    completed && companionId === "sleepy"
      ? navigationAssets.cheer
      : companion.body;
  return (
    <Page
      title={completed ? "Activity complete" : "Activity stopped"}
      back={goHome}
      home={goHome}
      contentStyle={{ gap: 12 }}
    >
      <Text ref={resultTitle} accessible variant="title" accessibilityRole="header" style={styles.title}>
        {activity.custom ? activity.title : activity.title.replaceAll("Sleepy", companion.name)}
      </Text>
      <View
        style={[
          styles.outcome,
          {
            minHeight: Math.max(210, height - insets.top - insets.bottom - 364),
          },
        ]}
      >
        <Image
          source={picture}
          accessibilityLabel={companion.name}
          style={styles.picture}
        />
        {(!completed || closing[activity.id as ActivityId]) && (
          <Text variant="heading" style={styles.closing}>
            {completed ? closing[activity.id as ActivityId] : "We can stop here."}
          </Text>
        )}
        {completed && !continued ? (
          <Text style={styles.reward}>
            +{rewardForSession(session)} familiarity
          </Text>
        ) : !completed ? (
          <Text variant="small">0 points added</Text>
        ) : null}
      </View>
      <View style={{ gap: 8 }}>
        <Button label="Back to home" onPress={goHome} />
        <Button
          secondary
          label="Choose another activity"
          onPress={() => {
            completionSound.stop();
            beginDiscovery();
            router.dismissTo("/discover");
          }}
        />
        {completed && (
          <Button
            secondary
            label="Continue a little longer"
            onPress={() => {
              if (continueActivity()) router.replace("/session");
              else if (
                session.durationSeconds !== null &&
                session.durationSeconds + 60 > 3600
              )
                setNotice(
                  "This session has reached its one-hour limit. Finish and choose No timer for an open-ended activity.",
                );
            }}
          />
        )}
        {friend && (
        <CompanionNotice friend={friend} onDismiss={dismiss} titleRef={unlockFocus.heading}
          onShow={unlockFocus.afterLayout} onClosed={unlockFocus.onDismiss} onSee={() => {
          dismiss();
          router.push({ pathname: "/companion/[id]", params: { id: friend.id, fromUnlock: "1" } });
        }} />
      )}
      {notice ? (
          <Text accessibilityRole="alert" variant="small">
            {notice}
          </Text>
        ) : null}
      </View>
    </Page>
  );
}
const styles = StyleSheet.create({
  title: { fontSize: 28, lineHeight: 35 },
  outcome: { alignItems: "center", justifyContent: "center", gap: 12 },
  picture: { width: 220, height: 220, resizeMode: "contain" },
  closing: { textAlign: "center", fontSize: 20, lineHeight: 27 },
  reward: {
    fontSize: 14,
    lineHeight: 20,
    color: colors.text,
    backgroundColor: colors.sage,
    borderWidth: 1,
    borderColor: "#A6B191",
    borderRadius: 20,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
});
