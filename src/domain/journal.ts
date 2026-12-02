import { isCompanionId, type CompanionId } from "./companions.ts";

export const MOODS = ["heavy", "mixed", "calm", "bright"] as const;
export type Mood = (typeof MOODS)[number];
export type JournalCompanion = CompanionId;
export type JournalEntry = {
  id: string;
  createdAt: number;
  dayKey: string;
  timezone: string;
  companionId: JournalCompanion;
  mood: Mood | null;
  text: string;
  reply: string;
  replyId: string;
};
export type Journal = { version: 1; entries: JournalEntry[] };
export const JOURNAL_TEXT_LIMIT = 2000;
export const emptyJournal = (): Journal => ({ version: 1, entries: [] });

// Original fixed responses verified in the running ALONG prototype.
export const moodReplies: Record<Mood, string> = {
  heavy: "Today feels heavy. I can sit with you for a while.",
  mixed: "A day can hold more than one feeling. There’s room for both here.",
  calm: "It’s good to have a calm moment together.",
  bright: "I’m glad there was a bright spot in your day.",
};
export const dayExamples = [
  { text: "I got outside today.", reply: "I’m glad you got outside for a moment. I’d love to hear what you noticed, if you feel like sharing." },
  { text: "I miss someone today.", reply: "It’s hard to miss someone. If a memory of them comes to mind, I’d be glad to hear it." },
  { text: "Something good happened.", reply: "I’m glad there was some good in today. I’m happy to share that moment with you." },
] as const;
export const defaultReply = "I’m glad you shared that part of your day with me. We can stay with it for a moment.";
export function isMood(value: unknown): value is Mood {
  return typeof value === "string" && (MOODS as readonly string[]).includes(value);
}
export function momentError(text: string, mood: Mood | null): string | null {
  if (text.trim().length > JOURNAL_TEXT_LIMIT) return "Keep your moment to 2,000 characters or fewer.";
  if (!text.trim() && !mood) return "Choose a feeling or write a few words to share.";
  return null;
}
export function replyForMoment(text: string, mood: Mood | null) {
  const example = dayExamples.findIndex(item => item.text.toLowerCase() === text.trim().toLowerCase());
  if (example >= 0) return { reply: dayExamples[example].reply, replyId: `example-${example}-v1` };
  if (mood) return { reply: moodReplies[mood], replyId: `mood-${mood}-v1` };
  return { reply: defaultReply, replyId: "moment-v1" };
}
export function localDayKey(timestamp: number, timezone = Intl.DateTimeFormat().resolvedOptions().timeZone): string {
  const parts = new Intl.DateTimeFormat("en-US", { timeZone: timezone, year: "numeric", month: "2-digit", day: "2-digit" }).formatToParts(timestamp);
  const part = (key: string) => parts.find(value => value.type === key)!.value;
  return `${part("year")}-${part("month")}-${part("day")}`;
}
export function createJournalEntry(id: string, text: string, mood: Mood | null, companionId: JournalCompanion, now: number, timezone = Intl.DateTimeFormat().resolvedOptions().timeZone): JournalEntry {
  if (!/^journal-[A-Za-z0-9-]+$/.test(id) || !Number.isSafeInteger(now) || now < 0) throw new Error("Invalid journal record.");
  if (mood !== null && !isMood(mood)) throw new Error("Invalid mood.");
  if (!isCompanionId(companionId)) throw new Error("Invalid companion.");
  const error = momentError(text, mood);
  if (error) throw new Error(error);
  return { id, createdAt: now, dayKey: localDayKey(now, timezone), timezone, companionId, mood, text: text.trim(), ...replyForMoment(text, mood) };
}
export function parseJournal(raw: string | null): Journal {
  if (raw === null) return emptyJournal();
  const value = JSON.parse(raw);
  if (!value || value.version !== 1 || !Array.isArray(value.entries)) throw new Error("Journal could not be read.");
  const entries: JournalEntry[] = [];
  const seen = new Set<string>();
  for (const entry of value.entries) {
    if (!entry || typeof entry.text !== "string" || typeof entry.timezone !== "string" || typeof entry.reply !== "string" || !entry.reply.trim() || entry.reply.length > 4000 || typeof entry.replyId !== "string" || !entry.replyId || entry.replyId.length > 100 || seen.has(entry.id)) continue;
    try {
      const { id, createdAt, dayKey, timezone, companionId, mood, text, reply, replyId } = entry;
      if (typeof id !== "string" || !/^journal-[A-Za-z0-9-]+$/.test(id) || !Number.isSafeInteger(createdAt) || createdAt < 0) continue;
      if (!isCompanionId(companionId) || (mood !== null && !isMood(mood)) || momentError(text, mood)) continue;
      if (typeof dayKey !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(dayKey)) continue;
      if (new Date(dayKey + "T12:00:00Z").toISOString().slice(0, 10) !== dayKey) continue;
      // Check that the original sharing time can be displayed. The saved dayKey
      // remains authoritative even when timezone rules have changed since sharing.
      new Intl.DateTimeFormat("en-US", { timeZone: timezone }).format(createdAt);
      entries.push({ id, createdAt, dayKey, timezone, companionId, mood, text, reply, replyId });
      seen.add(id);
    } catch { /* Keep valid entries without executing or displaying malformed records. */ }
  }
  return { version: 1, entries };
}
export function entriesForDay(journal: Journal, dayKey: string): JournalEntry[] {
  return journal.entries.filter(entry => entry.dayKey === dayKey).sort((a, b) => a.createdAt - b.createdAt);
}

export function archiveDays(journal: Journal, today: string): string[] {
  return [...new Set([today, ...journal.entries.map(entry => entry.dayKey)])].sort().reverse();
}
export function formatArchiveDay(dayKey: string): string {
  return new Intl.DateTimeFormat("en-US", { timeZone: "UTC", month: "long", day: "numeric", year: "numeric" })
    .format(new Date(dayKey + "T12:00:00Z"));
}
