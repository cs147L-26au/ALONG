import { useState } from "react";
import { useRouter } from "expo-router";
import { Image, Keyboard, KeyboardAvoidingView, Platform, Pressable, StyleSheet, TextInput, useWindowDimensions, View } from "react-native";
import { Page, Text, Button, Icon } from "../components/ui";
import { CloudSyncFooter } from "../components/CloudSync";
import { JournalActions, JournalStatus } from "../components/JournalActions";
import { MoodIcon } from "../components/MoodIcon";
import { MOODS, dayExamples, entriesForDay, momentError } from "../domain/journal";
import { announceAccessibility } from "../hooks/useAccessibilityFocus";
import { useAlong } from "../state/AlongProvider";
import { useJournal } from "../state/JournalProvider";
import { companionAssets, navigationAssets, sceneAssets } from "../theme/assets";
import { colors, shared } from "../theme/theme";
export default function MyDayScreen() {
  const router = useRouter();
  const { width, height } = useWindowDimensions();
  const { profile } = useAlong();
  const { journal, ready, busy, draft, mood, today, changeDraft, changeMood, share } = useJournal();
  const [examplesOpen, setExamplesOpen] = useState(false);
  const companion = companionAssets[profile.companion];
  const entries = entriesForDay(journal, today);
  const title = entries.length ? "Add to your day" : "Your moment";
  const sceneHeight = Math.max(93, Math.min(158, height * 0.18));
  const sceneWidth = Math.min(width, 600) - 40;
  const date = new Intl.DateTimeFormat("en-US", { weekday: "long", month: "short", day: "numeric" }).format(new Date(`${today}T12:00:00`));
  return <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : undefined}>
    <Page title="My day" back={() => router.canGoBack() ? router.back() : router.dismissTo("/")} home={() => router.dismissTo("/")} contentStyle={{ gap: 12, paddingTop: 0 }} top={
      <View style={styles.top}>
        <Text style={styles.date}>{date}</Text>
        <View style={styles.topRow}>
          <View style={styles.withGroup}>
            <Image source={navigationAssets.day} accessible={false} style={{ width: width <= 350 ? 32 : 39, height: width <= 350 ? 32 : 39, resizeMode: "contain" }} />
            <Text variant="heading" numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.85}
              style={[styles.with, width <= 350 && styles.compactWith]}>With {companion.name}</Text>
          </View>
          <Pressable accessibilityRole="button" accessibilityLabel="Read my day"
            accessibilityState={{ disabled: busy }} disabled={busy}
            style={({ pressed }) => [styles.read, width <= 350 && styles.compactRead, pressed && { opacity: 0.75 }, busy && { opacity: 0.45 }]}
            onPress={() => { Keyboard.dismiss(); router.push("/read-my-day"); }}>
            <Image source={navigationAssets.review} accessible={false} style={{ width: width <= 350 ? 22 : 27, height: width <= 350 ? 22 : 27, resizeMode: "contain" }} />
            <Text numberOfLines={1} style={[styles.readLabel, width <= 350 && styles.compactReadLabel]}>Read my day</Text>
          </Pressable>
        </View>
      </View>
    }>
      <JournalStatus />
      <View style={[styles.scene, { height: sceneHeight }]}>
        <Image source={sceneAssets.window} accessible={false} style={{ position: "absolute", width: sceneWidth, height: sceneWidth * 1244 / 700, top: -(sceneWidth * 1244 / 700 - sceneHeight) * 0.9 }} />
        <Image source={companion.body} accessibilityLabel={companion.name} style={{ position: "absolute", bottom: 0, width: "72%", height: "96%", resizeMode: "contain" }} />
        <View style={styles.sample}><Text variant="small">Sample room</Text></View>
      </View>
      {entries.length > 0 && <View accessibilityLabel="Conversation history" style={{ gap: 6 }}>
        {entries.map(entry => <View key={entry.id} style={{ gap: 6 }}>
          <View style={[styles.bubble, styles.user]}><Text style={styles.speaker}>You</Text>{entry.mood && <View style={styles.moodTag}><MoodIcon mood={entry.mood} size={19} /><Text style={styles.tag}>{entry.mood[0].toUpperCase()+entry.mood.slice(1)}</Text></View>}{!!entry.text && <Text>{entry.text}</Text>}</View>
          <View style={[styles.bubble, styles.reply]}><Text style={styles.speaker}>{companionAssets[entry.companionId].name}</Text><Text>{entry.reply}</Text></View>
        </View>)}
      </View>}
      <View style={[shared.card, styles.composer]}>
        <View accessibilityRole="radiogroup" accessibilityLabel="How are you feeling?" style={{ gap: 5 }}>
          <Text style={styles.label}>How are you feeling?</Text>
          <View style={{ flexDirection: "row", gap: 5 }}>
            {MOODS.map(value => <Pressable key={value} accessibilityRole="radio" accessibilityLabel={value[0].toUpperCase()+value.slice(1)} accessibilityState={{ checked: mood === value, disabled: !ready || busy }} aria-checked={mood === value} disabled={!ready || busy} onPress={() => changeMood(mood === value ? null : value)} style={[styles.mood, mood === value && styles.selected]}><MoodIcon mood={value} /><Text style={styles.tag}>{value[0].toUpperCase()+value.slice(1)}</Text></Pressable>)}
          </View>
        </View>
        <View style={{ gap: 6 }}><Text style={styles.label}>{title}</Text><TextInput accessibilityLabel={title} placeholder="Write a few words…" placeholderTextColor={colors.muted} value={draft} onChangeText={changeDraft} editable={ready && !busy} maxLength={2000} multiline textAlignVertical="top" style={styles.input} /></View>
        <Button label="Share" disabled={!ready || busy || !!momentError(draft, mood)} icon={<Image source={navigationAssets.send} accessible={false} style={{ width: 24, height: 24, resizeMode: "contain" }} />} style={{ minHeight: 46, paddingVertical: 8, borderRadius: 12 }} onPress={async () => { Keyboard.dismiss(); if (await share(profile.companion)) {
          setExamplesOpen(false);
          announceAccessibility("Moment saved. The companion’s reply is in your conversation.");
        } }} />
        <View>
          <Pressable accessibilityRole="button" accessibilityLabel="Try an example" accessibilityState={{ expanded: examplesOpen }} aria-expanded={examplesOpen} onPress={() => setExamplesOpen(value => !value)} style={{ minHeight: 44, flexDirection: "row", alignItems: "center", gap: 5 }}><View style={{ transform: [{ rotate: examplesOpen ? "90deg" : "0deg" }] }}><Icon name="chevron" size={14} /></View><Text style={styles.exampleLabel}>Try an example</Text></Pressable>
          {examplesOpen && <View style={{ gap: 6 }}>{dayExamples.map(example => <Button key={example.text} secondary label={example.text} disabled={busy || !ready} style={{ minHeight: 44, borderRadius: 12, paddingVertical: 8 }} onPress={() => changeDraft(example.text)} />)}<Text variant="small">Companion replies are prewritten.</Text></View>}
        </View>
      </View>
      {journal.entries.length > 0 && <JournalActions dayKey={today} />}
      <CloudSyncFooter />
    </Page>
  </KeyboardAvoidingView>;
}
const styles = StyleSheet.create({
  top: { width: "100%", maxWidth: 600, alignSelf: "center", paddingHorizontal: 20, paddingTop: 4, paddingBottom: 12, gap: 4 },
  topRow: { flexDirection: "row", alignItems: "stretch", gap: 8 },
  withGroup: { flex: 1, minWidth: 0, flexDirection: "row", alignItems: "center", gap: 8 },
  date: { fontSize: 14, lineHeight: 19, fontWeight: "500", color: colors.muted },
  with: { flexShrink: 1, fontSize: 21, lineHeight: 26 },
  compactWith: { fontSize: 18, lineHeight: 24 },
  read: { minHeight: 48, paddingHorizontal: 10, paddingVertical: 6, borderRadius: 13, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.card, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8 },
  compactRead: { paddingHorizontal: 8, gap: 6 },
  readLabel: { fontSize: 16, lineHeight: 24, fontWeight: "600" },
  compactReadLabel: { fontSize: 14, lineHeight: 20 },
  scene: { width: "100%", borderRadius: 22, overflow: "hidden", alignItems: "center", borderWidth: 1, borderColor: colors.border },
  sample: { position: "absolute", top: 9, left: 9, borderRadius: 12, backgroundColor: colors.card, paddingHorizontal: 8, paddingVertical: 3 },
  composer: { gap: 10, borderRadius: 22 },
  label: { fontSize: 16, lineHeight: 23, fontWeight: "600" },
  input: { minHeight: 66, fontFamily: "Inter", fontSize: 16, lineHeight: 24, padding: 10, color: colors.text, backgroundColor: colors.card, borderWidth: 1, borderColor: "#A69B83", borderRadius: 13 },
  mood: { flex: 1, minWidth: 0, minHeight: 54, paddingVertical: 4, paddingHorizontal: 2, borderRadius: 12, borderWidth: 1, borderColor: colors.border, alignItems: "center", justifyContent: "center", gap: 3, backgroundColor: colors.card },
  selected: { borderColor: colors.primary, backgroundColor: colors.sage, borderWidth: 2 },
  tag: { fontSize: 14, lineHeight: 20, fontWeight: "500" },
  exampleLabel: { fontSize: 14, lineHeight: 21, fontWeight: "600" },
  bubble: { paddingVertical: 9, paddingHorizontal: 13, maxWidth: "94%", borderRadius: 14, gap: 4 },
  user: { alignSelf: "flex-end", backgroundColor: colors.sage, borderWidth: 1, borderColor: colors.border },
  reply: { alignSelf: "flex-start", backgroundColor: colors.card, borderWidth: 1, borderColor: colors.border },
  speaker: { fontSize: 14, lineHeight: 20, fontWeight: "600", color: colors.muted },
  moodTag: { flexDirection: "row", alignItems: "center", gap: 4 },
});
