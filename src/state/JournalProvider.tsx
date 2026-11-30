import { userStorage } from "../storage/userStorage";
import { AppState } from "react-native";
import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { createJournalEntry, emptyJournal, localDayKey, momentError, type Journal, type Mood } from "../domain/journal";
import { JournalRepository } from "../services/journalRepository";
import type { CompanionId } from "../theme/assets";
function useJournalState() {
  const repository = useRef(new JournalRepository(userStorage)).current;
  const [journal, setJournal] = useState<Journal>(emptyJournal);
  const [ready, setReady] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [draft, setDraft] = useState("");
  const [mood, setMood] = useState<Mood | null>(null);
  const [today, setToday] = useState(() => localDayKey(Date.now()));
  const locked = useRef(false);
  const submission = useRef<ReturnType<typeof createJournalEntry> | null>(null);
  const mounted = useRef(true);
  const load = useCallback(async (fresh = false) => {
    if (locked.current) return;
    locked.current = true;
    setBusy(true);
    setError(null);
    try { const data = await (fresh ? repository.reload() : repository.load()); if (mounted.current) { setJournal(data); setReady(true); } }
    catch { if (mounted.current) setError("Your journal could not be loaded. Try again before sharing."); }
    finally { locked.current = false; if (mounted.current) setBusy(false); }
  }, [repository]);
  useEffect(() => {
    mounted.current = true;
    void load();
    const unsubscribe = userStorage.subscribeDocument("journal", () => { void load(true); });
    return () => { mounted.current = false; unsubscribe(); };
  }, [load]);
  useEffect(() => {
    const refresh = () => setToday(localDayKey(Date.now()));
    const timer = setInterval(refresh, 30000);
    const listener = AppState.addEventListener("change", state => { if (state === "active") refresh(); });
    return () => { clearInterval(timer); listener.remove(); };
  }, []);
  const changeDraft = (value: string) => { submission.current = null; setDraft(value); };
  const changeMood = (value: Mood | null) => { submission.current = null; setMood(value); };
  const share = async (companion: CompanionId) => {
    if (locked.current || !ready) return false;
    const invalid = momentError(draft, mood);
    if (invalid) { setError(invalid); return false; }
    locked.current = true;
    setBusy(true);
    setError(null);
    try {
      const entry = submission.current ?? createJournalEntry(`journal-${Date.now()}-${Math.random().toString(36).slice(2)}`, draft, mood, companion, Date.now());
      submission.current = entry;
      const data = await repository.append(entry);
      if (mounted.current) { setJournal(data); setDraft(""); setMood(null); setToday(localDayKey(Date.now())); }
      submission.current = null;
      return true;
    } catch { if (mounted.current) setError("Your moment could not be saved. Your words are still here; please try Share again."); return false; }
    finally { locked.current = false; if (mounted.current) setBusy(false); }
  };
  const clear = async () => {
    if (locked.current) return false;
    locked.current = true;
    setBusy(true);
    setError(null);
    try {
      const data = await repository.clear();
      if (mounted.current) { setJournal(data); setDraft(""); setMood(null); setReady(true); }
      submission.current = null;
      return true;
    } catch { if (mounted.current) setError("Your entries could not be cleared. Please try again."); return false; }
    finally { locked.current = false; if (mounted.current) setBusy(false); }
  };
  return { journal, ready, busy, error, draft, mood, today, changeDraft, changeMood, share, clear, retry: load };
}
const Context = createContext<ReturnType<typeof useJournalState> | null>(null);
export function JournalProvider({ children }: { children: ReactNode }) {
  const state = useJournalState();
  return <Context.Provider value={state}>{children}</Context.Provider>;
}
export function useJournal() {
  const state = useContext(Context);
  if (!state) throw new Error("JournalProvider is missing.");
  return state;
}
