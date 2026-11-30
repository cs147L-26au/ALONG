import { isMood, momentError, parseJournal, replyForMoment, type Mood, type Journal, type JournalEntry } from "../domain/journal.ts";
export const JOURNAL_KEY = "along-native-journal-v1";
export interface JournalStorage {
  getItem(key: string): Promise<string | null>;
  compareAndSetItem(key: string, expected: string | null, value: string): Promise<boolean>;
}
/** One journal document, one serialized write queue. Storage can be replaced later. */
export class JournalRepository {
  private journal: Journal | null = null;
  private queue: Promise<void> = Promise.resolve();
  private storage: JournalStorage;
  constructor(storage: JournalStorage) { this.storage = storage; }
  private serialize<T>(operation: () => Promise<T>): Promise<T> {
    const result = this.queue.then(operation);
    this.queue = result.then(() => {}, () => {});
    return result;
  }
  private async read(): Promise<Journal> {
    if (!this.journal) this.journal = parseJournal(await this.storage.getItem(JOURNAL_KEY));
    return this.journal;
  }
  load(): Promise<Journal> { return this.serialize(() => this.read()); }
  reload(): Promise<Journal> { return this.serialize(() => { this.journal = null; return this.read(); }); }
  private mutate(update: (entries: JournalEntry[]) => JournalEntry[]): Promise<Journal> {
    return this.serialize(async () => {
      for (;;) {
        const raw = await this.storage.getItem(JOURNAL_KEY);
        const current = parseJournal(raw);
        const entries = update(current.entries);
        const next: Journal = { version: 1, entries };
        if (entries !== current.entries) {
          const saved = await this.storage.compareAndSetItem(JOURNAL_KEY, raw, JSON.stringify(next));
          if (!saved) continue; // Reapply only this mutation to the just-restored snapshot.
        }
        this.journal = next;
        return next;
      }
    });
  }
  append(entry: JournalEntry): Promise<Journal> {
    return this.mutate(entries => entries.some(saved => saved.id === entry.id) ? entries : [...entries, entry]);
  }
  edit(id: string, text: string, mood: Mood | null): Promise<Journal> {
    return this.mutate(entries => {
      const target = entries.find(entry => entry.id === id);
      if (!target) throw new Error("That moment is no longer in your journal.");
      if (mood !== null && !isMood(mood)) throw new Error("Invalid mood.");
      const error = momentError(text, mood);
      if (error) throw new Error(error);
      const updated = { ...target, text: text.trim(), mood, ...replyForMoment(text, mood) };
      return entries.map(entry => entry.id === id ? updated : entry);
    });
  }
  remove(id: string): Promise<Journal> {
    return this.mutate(entries => {
      const remaining = entries.filter(entry => entry.id !== id);
      return remaining.length === entries.length ? entries : remaining;
    });
  }
  clearDay(dayKey: string): Promise<Journal> {
    return this.mutate(entries => {
      const remaining = entries.filter(entry => entry.dayKey !== dayKey);
      return remaining.length === entries.length ? entries : remaining;
    });
  }
}
