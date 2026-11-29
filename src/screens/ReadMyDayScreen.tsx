import { Image, StyleSheet, View } from "react-native";
import { useRouter } from "expo-router";
import { Button, Page, Text } from "../components/ui";
import { JournalActions, JournalStatus } from "../components/JournalActions";
import { MoodIcon } from "../components/MoodIcon";
import { entriesForDay } from "../domain/journal";
import { useJournal } from "../state/JournalProvider";
import { navigationAssets } from "../theme/assets";
import { colors } from "../theme/theme";
export default function ReadMyDayScreen() {
  const router = useRouter();
  const { journal, today, ready } = useJournal();
  const entries = entriesForDay(journal, today);
  const moods = entries.filter(entry => entry.mood);
  const date = new Intl.DateTimeFormat("en-US", { month: "long", day: "numeric", year: "numeric" }).format(new Date(`${today}T12:00:00`));
  const back = () => router.canGoBack() ? router.back() : router.replace("/my-day");
  return <Page title="Read my day" back={back} home={() => router.dismissTo("/")} contentStyle={{ gap: 16 }}>
    <JournalStatus />
    <View style={{ flexDirection: "row", gap: 10, alignItems: "center" }}>
      <Image source={navigationAssets.review} accessible={false} style={{ width: 56, height: 56, resizeMode: "contain" }} />
      <View style={{ flex: 1 }}><Text variant="small">My journal</Text><Text variant="heading" style={{ fontSize: 24, lineHeight: 30 }}>{date}</Text></View>
    </View>
    {ready && <View style={styles.paper}>
      {entries.length === 0 ? <><Text variant="heading" style={styles.heading}>A fresh page</Text><Text>Share a feeling or a few words to start today’s entry.</Text></> : <>
        {moods.length > 0 && <><Text variant="heading" style={styles.heading}>Mood check-ins</Text><View style={{ flexDirection: "row", gap: 8, flexWrap: "wrap" }}>{moods.map(entry => <View key={entry.id} style={styles.tag}><MoodIcon mood={entry.mood!} size={19} /><Text style={{ fontSize: 14 }}>{entry.mood![0].toUpperCase()+entry.mood!.slice(1)}</Text></View>)}</View></>}
        <Text variant="heading" style={styles.heading}>In your words</Text>
        <View style={{ gap: 16, borderLeftWidth: 1, borderColor: colors.border, paddingLeft: 15 }}>
          {entries.map(entry => <View key={entry.id} style={{ gap: 4 }}>
            <View style={[styles.tag, { flexWrap: "wrap" }]}><Text style={{ fontSize: 14, lineHeight: 20, fontWeight: "600" }}>{new Intl.DateTimeFormat("en-US", { timeZone: entry.timezone, hour: "numeric", minute: "2-digit" }).format(entry.createdAt)}</Text>{entry.mood && <View style={styles.tag}><MoodIcon mood={entry.mood} size={19} /><Text style={{ fontSize: 14 }}>{entry.mood[0].toUpperCase()+entry.mood.slice(1)}</Text></View>}</View>
            <Text>{entry.text || "Mood check-in"}</Text>
          </View>)}
        </View>
      </>}
    </View>}
    <Button secondary label="Back to conversation" onPress={back} />
    <JournalActions />
  </Page>;
}
const styles = StyleSheet.create({
  paper: { backgroundColor: colors.card, borderWidth: 1, borderColor: colors.border, borderRadius: 18, padding: 18, gap: 14 },
  heading: { fontSize: 19, lineHeight: 25 },
  tag: { flexDirection: "row", alignItems: "center", gap: 5 },
});
