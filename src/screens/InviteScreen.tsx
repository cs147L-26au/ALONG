import { useCallback, useRef, useState, type ComponentRef } from "react";
import { useFocusEffect, useRouter } from "expo-router";
import { Image, Keyboard, KeyboardAvoidingView, Platform, Pressable, StyleSheet, TextInput, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { DurationEditor } from "../components/DurationEditor";
import { InviteIdeaIcon } from "../components/InviteIdeaIcon";
import { DiscoverySymbol } from "../components/DiscoverySymbol";
import { Button, Page, Text } from "../components/ui";
import { createCustomActivity, customTitleError } from "../domain/customActivities";
import { spokenDuration } from "../hooks/useAccessibilityFocus";
import { formatTime } from "../domain/session";
import { useAlong } from "../state/AlongProvider";
import { companionAssets, navigationAssets } from "../theme/assets";
import { colors, shared } from "../theme/theme";

const ideas = ["Make a cup of tea", "Sketch a leaf", "Read a poem"];
export default function InviteScreen() {
  const router = useRouter();
  const { height, width } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const { profile, createInvitation, storageError } = useAlong();
  const companion = companionAssets[profile.companion];
  const [draft, setDraft] = useState("");
  const [duration, setDuration] = useState<number | null>(120);
  const durationOpener = useRef<ComponentRef<typeof Pressable>>(null);
  const [editingTime, setEditingTime] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sending, setSending] = useState(false);
  const sendingRef = useRef(false);
  const draftId = useRef<string | null>(null);
  const input = useRef<ComponentRef<typeof TextInput>>(null);
  useFocusEffect(useCallback(() => {
    sendingRef.current = false;
    setSending(false);
  }, []));
  const changeDraft = (value: string) => {
    draftId.current = null;
    setDraft(value);
    setError(null);
  };
  const send = () => {
    if (sendingRef.current) return;
    const invalid = customTitleError(draft);
    if (invalid) { setError(invalid); input.current?.focus(); return; }
    sendingRef.current = true;
    setSending(true);
    Keyboard.dismiss();
    try {
      const id = draftId.current ?? `custom-${Date.now()}-${Math.random().toString(36).slice(2)}`;
      draftId.current = id;
      createInvitation(createCustomActivity(id, draft, duration, Date.now()));
      router.push({ pathname: "/activity/[id]", params: { id, invited: "1" } });
    } catch {
      setError("Your invitation could not be created. Please try again.");
      sendingRef.current = false;
      setSending(false);
    }
  };
  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : undefined}>
      <Page title={`Invite ${companion.name}`} back={() => router.canGoBack() ? router.back() : router.dismissTo("/")} home={() => router.dismissTo("/")} contentStyle={{ gap: 12, paddingTop: 6, minHeight: Math.max(500, height - insets.top - insets.bottom - 84) }}>
        <View style={[shared.card, styles.form]}>
          <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
            <Image source={companion.energy.low} accessible={false} style={{ width: 44, height: 44, resizeMode: "contain" }} />
            <Text variant="heading" accessibilityRole="header" numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.8} style={[styles.heading, width <= 350 && { fontSize: 14.5 }]}>What shall we do together?</Text>
          </View>
          <View style={{ gap: 8 }}>
            <Text style={styles.label}>Try an idea</Text>
            <View style={styles.ideas}>
              {ideas.map((idea, index) => <Pressable key={idea} accessibilityRole="button" accessibilityLabel={idea} onPress={() => changeDraft(idea)} style={styles.idea}>
                <InviteIdeaIcon index={index} /><Text style={{ fontSize: 14, lineHeight: 20, fontWeight: "500" }}>{idea}</Text>
              </Pressable>)}
            </View>
          </View>
          <View style={{ gap: 8 }}>
            <Text style={styles.label}>Your activity</Text>
            <TextInput ref={input} accessibilityLabel="Your activity" placeholder="What would you like to do together?" placeholderTextColor={colors.muted} value={draft} onChangeText={changeDraft} maxLength={200} multiline textAlignVertical="top" style={styles.input} />
            <Text variant="small">Up to 200 characters.</Text>
          </View>
          <View style={{ gap: 8 }}>
            <Text style={styles.label}>Duration</Text>
            <Pressable ref={durationOpener} accessibilityRole="button" accessibilityLabel={`Edit time. ${duration === null ? "No timer" : spokenDuration(duration)}`} onPress={() => { Keyboard.dismiss(); setEditingTime(true); }} style={styles.duration}>
              <DiscoverySymbol name="clock" size={20} />
              <Text style={{ flex: 1 }}>{duration === null ? "No timer" : `${Math.floor(duration / 60) ? Math.floor(duration / 60) + " min " : ""}${duration % 60 ? duration % 60 + " sec" : ""}`.trim()}</Text>
              <Text style={{ fontWeight: "600" }}>Edit time</Text>
            </Pressable>
          </View>
          <Text variant="small">Find this activity later in Library → Customized activities.</Text>
          {storageError && <Text accessibilityRole="alert" variant="small">{storageError}</Text>}
          {error && <Text accessibilityRole="alert" style={{ color: "#8C342A" }}>{error}</Text>}
        </View>
        <View style={{ flex: 1, minHeight: 12 }} />
        <Button label="Send invite" disabled={sending} onPress={send} icon={<Image source={navigationAssets.send} accessible={false} style={{ width: 27, height: 27, resizeMode: "contain" }} />} />
        <DurationEditor opener={durationOpener} visible={editingTime} value={duration} onClose={() => setEditingTime(false)} onSave={value => { draftId.current = null; setDuration(value); setEditingTime(false); }} />
      </Page>
    </KeyboardAvoidingView>
  );
}
const styles = StyleSheet.create({
  form: { gap: 18, borderRadius: 22, padding: 18 },
  heading: { fontSize: 17, lineHeight: 25, flex: 1 },
  label: { fontSize: 15, lineHeight: 21, fontWeight: "600" },
  ideas: { flexDirection: "row", flexWrap: "wrap", gap: 6 },
  idea: { flexDirection: "row", alignItems: "center", gap: 6, minHeight: 44, borderWidth: 1, borderColor: colors.border, borderRadius: 13, backgroundColor: colors.paper, paddingHorizontal: 10, paddingVertical: 10, justifyContent: "center" },
  input: { minHeight: 90, borderWidth: 1, borderColor: "#A69B83", borderRadius: 14, padding: 12, color: colors.text, fontFamily: "Inter", fontSize: 16, lineHeight: 24, backgroundColor: colors.card },
  duration: { flexDirection: "row", gap: 8, alignItems: "center", minHeight: 50, padding: 10, borderWidth: 1, borderColor: colors.border, borderRadius: 14, backgroundColor: colors.card },
});
