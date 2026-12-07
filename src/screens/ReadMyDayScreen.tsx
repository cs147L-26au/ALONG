import { useEffect, useRef, useState, type ComponentRef } from "react";
import { Image, KeyboardAvoidingView, Modal, Platform, Pressable, StyleSheet, TextInput, useWindowDimensions, View } from "react-native";
import { useRouter } from "expo-router";
import { Button, Icon, Page, Text } from "../components/ui";
import { CloudSyncFooter } from "../components/CloudSync";
import { JournalActions, JournalStatus } from "../components/JournalActions";
import { MoodIcon } from "../components/MoodIcon";
import { archiveDays, entriesForDay, formatArchiveDay, JOURNAL_TEXT_LIMIT, MOODS, momentError, type JournalEntry, type Mood } from "../domain/journal";
import { focusAccessibility, useAccessibilityFocus } from "../hooks/useAccessibilityFocus";
import { useJournal } from "../state/JournalProvider";
import { companionAssets, navigationAssets } from "../theme/assets";
import { colors, shared } from "../theme/theme";

const moodLabel = (mood: Mood) => mood[0].toUpperCase() + mood.slice(1);
const timeShared = (entry: JournalEntry) => new Intl.DateTimeFormat("en-US", {
  timeZone: entry.timezone, hour: "numeric", minute: "2-digit",
}).format(entry.createdAt);

function EntryEditor({ entry, close }: { entry: JournalEntry; close: () => void }) {
  const { busy, edit } = useJournal();
  const heading = useRef<ComponentRef<typeof Text>>(null);
  useEffect(() => {
    const frame = requestAnimationFrame(() => focusAccessibility(heading.current));
    return () => cancelAnimationFrame(frame);
  }, []);
  const [text, setText] = useState(entry.text);
  const [mood, setMood] = useState(entry.mood);
  return <View style={styles.editor}>
    <Text ref={heading} accessible accessibilityRole="header" style={styles.label}>Edit your moment</Text>
    <TextInput multiline accessibilityLabel="Edit your words" value={text} onChangeText={setText}
      editable={!busy} maxLength={JOURNAL_TEXT_LIMIT} placeholder="Write a few words…" placeholderTextColor={colors.muted}
      textAlignVertical="top" style={styles.input} />
    <View accessibilityRole="radiogroup" accessibilityLabel="How are you feeling?" style={styles.row}>
      {MOODS.map(value => <Pressable key={value} accessibilityRole="radio" accessibilityLabel={moodLabel(value)}
        accessibilityState={{ checked: mood === value, disabled: busy }} disabled={busy}
        onPress={() => setMood(mood === value ? null : value)} style={[styles.moodButton, mood === value && styles.selected]}>
        <MoodIcon mood={value} size={19} /><Text variant="small">{moodLabel(value)}</Text>
      </Pressable>)}
    </View>
    <View style={styles.row}>
      <Button label="Save changes" disabled={busy || !!momentError(text, mood)} onPress={async () => {
        if (await edit(entry.id, text, mood)) close();
      }} style={styles.action} />
      <Button secondary label="Cancel" disabled={busy} onPress={close} style={styles.action} />
    </View>
  </View>;
}

export default function ReadMyDayScreen() {
  const router = useRouter();
  const { width } = useWindowDimensions();
  const { journal, today, ready, busy, error, remove } = useJournal();
  const days = archiveDays(journal, today);
  const [chosenDay, setChosenDay] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<string | null>(null);
  const [deleting, setDeleting] = useState<JournalEntry | null>(null);
  const dateControl = useRef<ComponentRef<typeof Pressable>>(null);
  const editControls = useRef(new Map<string, ComponentRef<typeof Pressable>>());
  const deleteControls = useRef(new Map<string, ComponentRef<typeof Pressable>>());
  const editOpener = useRef<ComponentRef<typeof Pressable> | null>(null);
  const deleteOpener = useRef<ComponentRef<typeof Pressable> | null>(null);
  const focus = useAccessibilityFocus(deleting !== null, deleteOpener, dateControl);
  const closeEditor = () => {
    setEditing(null);
    requestAnimationFrame(() => focusAccessibility(editOpener.current ?? dateControl.current));
  };
  const selected = chosenDay && days.includes(chosenDay) ? chosenDay : today;
  const entries = entriesForDay(journal, selected);
  const moods = entries.filter(entry => entry.mood);
  const hasActiveEditor = entries.some(entry => entry.id === editing);
  const back = () => router.canGoBack() ? router.back() : router.replace("/my-day");
  const closeDelete = () => { if (!busy) setDeleting(null); };
  return <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : undefined}>
    <Page title="Read my day" back={back} home={() => router.dismissTo("/")} contentStyle={{ gap: 16 }}>
      <JournalStatus />
      <View style={styles.dateHeader}>
        <Image source={navigationAssets.review} accessible={false} style={styles.reviewIcon} />
        <View style={{ flex: 1 }}>
          <Text variant="small">My journal</Text>
          <Pressable ref={dateControl} accessibilityRole="button" accessibilityLabel={`Choose date, ${formatArchiveDay(selected)}`}
            accessibilityState={{ expanded: open, disabled: !ready || busy }} disabled={!ready || busy}
            onPress={() => setOpen(!open)} style={styles.dateToggle}>
            <Text variant="heading" numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.8}
              style={[styles.dateLabel, width <= 350 && styles.compactDateLabel]}>{formatArchiveDay(selected)}</Text>
            <View style={{ transform: [{ rotate: open ? "-90deg" : "90deg" }] }}><Icon name="chevron" size={18} /></View>
          </Pressable>
        </View>
      </View>
      {open && <View style={styles.dateList}>
        {days.map(day => <Pressable key={day} accessibilityRole="button" accessibilityState={{ selected: selected === day }}
          style={[styles.dateOption, selected === day && styles.selected]} onPress={() => {
            setChosenDay(day === today ? null : day); setEditing(null); setOpen(false);
            requestAnimationFrame(() => focusAccessibility(dateControl.current));
          }}>
          <Text>{formatArchiveDay(day)}{day === today ? " · Today" : ""}</Text>
          {selected === day && <Icon name="check" size={18} />}
        </Pressable>)}
      </View>}
      {ready && <View style={styles.paper}>
        {!entries.length ? <>
          <Text variant="heading" style={styles.heading}>A fresh page</Text>
          <Text>Share a feeling or a few words to start today’s entry.</Text>
        </> : <>
          {moods.length > 0 && <>
            <Text variant="heading" style={styles.heading}>Mood check-ins</Text>
            <View style={styles.row}>{moods.map(entry => <View key={entry.id} style={styles.tag}>
              <MoodIcon mood={entry.mood!} size={19} /><Text variant="small">{moodLabel(entry.mood!)}</Text>
            </View>)}</View>
          </>}
          <Text variant="heading" style={styles.heading}>In your words</Text>
          {entries.map(entry => <View key={entry.id} style={styles.entry}>
            <View style={styles.entryHeader}>
              <View style={[styles.row, styles.entryMeta]}>
                <Text style={styles.label}>You · {timeShared(entry)}</Text>
                {entry.mood && <View style={styles.tag}><MoodIcon mood={entry.mood} size={19} /><Text variant="small">{moodLabel(entry.mood)}</Text></View>}
              </View>
              <View style={styles.entryActions}>
                <Pressable ref={node => {
                    if (node) editControls.current.set(entry.id, node);
                    else editControls.current.delete(entry.id);
                  }} accessibilityRole="button"
                  accessibilityLabel={`Edit moment at ${timeShared(entry)}`}
                  accessibilityState={{ disabled: busy || hasActiveEditor }} disabled={busy || hasActiveEditor}
                  onPress={() => { editOpener.current = editControls.current.get(entry.id) ?? null; setEditing(entry.id); }}
                  style={({ pressed }) => [styles.iconAction, pressed && styles.selected, (busy || hasActiveEditor) && { opacity: 0.45 }]}>
                  <Icon name="pencil" size={20} />
                </Pressable>
                <Pressable ref={node => {
                    if (node) deleteControls.current.set(entry.id, node);
                    else deleteControls.current.delete(entry.id);
                  }} accessibilityRole="button"
                  accessibilityLabel={`Delete moment at ${timeShared(entry)}`}
                  accessibilityState={{ disabled: busy || hasActiveEditor }} disabled={busy || hasActiveEditor}
                  onPress={() => { deleteOpener.current = deleteControls.current.get(entry.id) ?? null; setDeleting(entry); }}
                  style={({ pressed }) => [styles.iconAction, pressed && styles.selected, (busy || hasActiveEditor) && { opacity: 0.45 }]}>
                  <Icon name="trash" size={20} color="#B44942" />
                </Pressable>
              </View>
            </View>
            {!!entry.text && <Text>{entry.text}</Text>}
            <Text style={styles.label}>{companionAssets[entry.companionId].name}</Text>
            <Text>{entry.reply}</Text>
            {editing === entry.id && <EntryEditor entry={entry} close={closeEditor} />}
          </View>)}
        </>}
      </View>}
      <Button secondary label="Back to conversation" onPress={back} />
      <JournalActions dayKey={selected} />
      <CloudSyncFooter />
      <Modal visible={deleting !== null} transparent animationType="fade" onRequestClose={closeDelete} onShow={focus.afterLayout} onDismiss={focus.onDismiss}>
        <View style={styles.overlay}><View accessibilityViewIsModal onAccessibilityEscape={closeDelete} style={[shared.card, styles.dialog]}>
          <Text ref={node => { focus.heading.current = node; }} accessible variant="heading" accessibilityRole="header">Delete this moment?</Text>
          {deleting && <Text>This removes your moment from {formatArchiveDay(deleting.dayKey)} at {timeShared(deleting)} and its companion reply.</Text>}
          {error && <Text accessibilityRole="alert">{error}</Text>}
          <Button secondary label="Keep moment" disabled={busy} onPress={closeDelete} />
          <Button secondary label="Delete moment" disabled={busy} style={{ backgroundColor: "#F6DEDB" }} onPress={async () => {
            if (deleting && await remove(deleting.id)) { deleteOpener.current = null; setDeleting(null); }
          }} />
        </View></View>
      </Modal>
    </Page>
  </KeyboardAvoidingView>;
}
const styles = StyleSheet.create({
  dateHeader: { flexDirection: "row", gap: 10, alignItems: "center" },
  reviewIcon: { width: 56, height: 56, resizeMode: "contain" },
  dateToggle: { minHeight: 44, flexDirection: "row", gap: 6, alignItems: "center" },
  dateLabel: { flexShrink: 1, fontSize: 20, lineHeight: 26 },
  compactDateLabel: { fontSize: 18, lineHeight: 24 },
  dateList: { backgroundColor: colors.card, borderColor: colors.border, borderWidth: 1, borderRadius: 14, padding: 5 },
  dateOption: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", minHeight: 44, borderRadius: 10, paddingHorizontal: 12 },
  paper: { backgroundColor: colors.card, borderWidth: 1, borderColor: colors.border, borderRadius: 18, padding: 18, gap: 14 },
  heading: { fontSize: 19, lineHeight: 25 },
  row: { flexDirection: "row", gap: 8, flexWrap: "wrap", alignItems: "center" },
  tag: { flexDirection: "row", alignItems: "center", gap: 5 },
  entryHeader: { flexDirection: "row", alignItems: "center", gap: 4 },
  entryMeta: { flex: 1, minWidth: 0 },
  entryActions: { flexDirection: "row", flexShrink: 0 },
  iconAction: { width: 44, height: 44, alignItems: "center", justifyContent: "center", borderRadius: 12 },
  entry: { borderLeftWidth: 1, borderColor: colors.border, paddingLeft: 12, gap: 6 },
  label: { fontSize: 14, lineHeight: 20, fontWeight: "600", color: colors.muted },
  action: { minHeight: 44, paddingVertical: 6, paddingHorizontal: 12 },
  editor: { gap: 10 },
  input: { padding: 10, minHeight: 72, color: colors.text, fontFamily: "Inter", fontSize: 16, borderColor: colors.border, borderWidth: 1, borderRadius: 12 },
  moodButton: { alignItems: "center", flexDirection: "row", gap: 4, minHeight: 44, paddingHorizontal: 7, borderRadius: 10, borderColor: colors.border, borderWidth: 1 },
  selected: { backgroundColor: colors.sage },
  overlay: { flex: 1, padding: 24, alignItems: "center", justifyContent: "center", backgroundColor: "#18211470" },
  dialog: { maxWidth: 380, width: "100%", gap: 18 },
});
