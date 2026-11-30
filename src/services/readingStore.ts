import { loadPoem, RepeatedPoemError, type Poem } from "./poetry.ts";

type ReadingSnapshot = {
  poem: Poem | null;
  loading: boolean;
  error: string | null;
  viewer: string | null;
};

// Ephemeral state for one reading flow: never stored with profile/cloud data.
export class ReadingStore {
  private state: ReadingSnapshot = { poem: null, loading: false, error: null, viewer: null };
  private listeners = new Set<() => void>();
  private scopes = new Set<string>();
  private request: AbortController | null = null;
  private loader: typeof loadPoem;

  constructor(loader: typeof loadPoem = loadPoem) { this.loader = loader; }
  getSnapshot = () => this.state;
  subscribe = (listener: () => void) => {
    this.listeners.add(listener);
    return () => { this.listeners.delete(listener); };
  };
  private update(patch: Partial<ReadingSnapshot>) {
    this.state = { ...this.state, ...patch };
    this.listeners.forEach(listener => listener());
  }
  private prepare(scope: string) {
    if (this.scopes.has(scope)) return;
    this.request?.abort();
    this.request = null;
    this.scopes = new Set([scope]);
    this.update({ poem: null, loading: false, error: null, viewer: null });
  }
  shareWith(setupScope: string, sessionScope: string) {
    this.prepare(setupScope);
    this.close(setupScope);
    this.scopes.add(sessionScope);
  }
  open(scope: string) {
    this.prepare(scope);
    this.update({ viewer: scope });
    if (!this.state.poem) void this.refresh(scope);
  }
  close(scope: string) {
    if (this.state.viewer !== scope) return;
    this.request?.abort();
    this.request = null;
    this.update({ viewer: null, loading: false, error: null });
  }
  async refresh(scope: string) {
    if (this.state.viewer !== scope || this.request) return;
    const controller = new AbortController();
    this.request = controller;
    this.update({ loading: true, error: null });
    try {
      const poem = await this.loader(controller.signal, this.state.poem ?? undefined);
      if (this.request === controller && !controller.signal.aborted) {
        this.update({ poem, error: null });
      }
    } catch (error) {
      if (this.request === controller && !controller.signal.aborted) {
        this.update({ error: error instanceof RepeatedPoemError
          ? "Couldn’t find a different poem just now. Please try again."
          : this.state.poem
            ? "Another poem couldn’t load. Your current reading is still here."
            : "The poem couldn’t load. Try again, or use your own reading." });
      }
    } finally {
      if (this.request === controller) {
        this.request = null;
        this.update({ loading: false });
      }
    }
  }
}

export const readingStore = new ReadingStore();
