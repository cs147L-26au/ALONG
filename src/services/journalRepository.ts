import { emptyJournal, parseJournal, type Journal, type JournalEntry } from "../domain/journal.ts";
export const JOURNAL_KEY = "along-native-journal-v1";
export interface JournalStorage {
  getItem(key: string): Promise<string | null>;
  setItem(key: string, value: string): Promise<unknown>;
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
  append(entry: JournalEntry): Promise<Journal> {
    return this.serialize(async () => {
      const current = await this.read();
      if (current.entries.some(saved => saved.id === entry.id)) return current;
      const next: Journal = { version: 1, entries: [...current.entries, entry] };
      await this.storage.setItem(JOURNAL_KEY, JSON.stringify(next));
      this.journal = next;
      return next;
    });
  }
  clear(): Promise<Journal> {
    return this.serialize(async () => {
      // Earlier writes finish first, so they cannot resurrect cleared entries.
      const next = emptyJournal();
      await this.storage.setItem(JOURNAL_KEY, JSON.stringify(next));
      this.journal = next;
      return next;
    });
  }
}
