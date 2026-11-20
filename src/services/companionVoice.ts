export type VoiceSnapshot = {
  sessionId: string | null;
  cueKey: string | null;
  source: number | undefined;
  active: boolean;
  running: boolean;
  muted: boolean;
  blocked: boolean;
};
export type VoiceReport = {
  state:
    | "idle"
    | "waiting"
    | "playing"
    | "paused"
    | "finished"
    | "skipped"
    | "error";
  error: string | null;
};
export type VoiceEvent = {
  playing?: boolean;
  finished?: boolean;
  error?: string | null;
};
export type VoiceHandle = { play(): void; pause(): void; remove(): void };
export type VoiceOutput = {
  create(source: number, notify: (event: VoiceEvent) => void): VoiceHandle;
};

// Lives with AlongProvider so returning from Result cannot replay an old cue.
// Only the current session's at most three cues per companion are retained.
export class VoiceLedger {
  private session: string | null = null;
  private cues = new Set<string>();
  observe(session: string, cue: string): boolean {
    if (session !== this.session) {
      this.session = session;
      this.cues.clear();
    }
    const fresh = !this.cues.has(cue);
    this.cues.add(cue);
    return fresh;
  }
}

export class CompanionVoiceController {
  private player: VoiceHandle | null = null;
  private current: VoiceSnapshot | null = null;
  private key: string | null = null;
  private generation = 0;
  private ready = false;
  private disposed = false;
  private wantsPlay = false;
  private report: VoiceReport = { state: "idle", error: null };
  private output: VoiceOutput;
  private ledger: VoiceLedger;
  private notify: (report: VoiceReport) => void;
  constructor(
    output: VoiceOutput,
    ledger: VoiceLedger,
    notify: (report: VoiceReport) => void = () => {},
  ) {
    this.output = output;
    this.ledger = ledger;
    this.notify = notify;
  }

  private emit(state: VoiceReport["state"], error: string | null = null) {
    if (this.report.state === state && this.report.error === error) return;
    this.report = { state, error };
    this.notify(this.report);
  }
  private clearPlayer() {
    this.generation++;
    this.wantsPlay = false;
    const player = this.player;
    this.player = null;
    if (player) {
      try {
        player.pause();
      } catch {}
      try {
        player.remove();
      } catch {}
    }
  }
  setReady(ready: boolean) {
    if (this.disposed) return;
    this.ready = ready;
    if (this.current) this.update(this.current);
  }
  setupFailed() {
    if (!this.disposed)
      this.emit("error", "Voice couldn’t play. You can still use captions.");
  }
  update(snapshot: VoiceSnapshot) {
    if (this.disposed) return;
    this.current = snapshot;
    if (snapshot.cueKey !== this.key) {
      this.clearPlayer();
      this.key = snapshot.cueKey;
      const fresh =
        snapshot.sessionId && snapshot.cueKey
          ? this.ledger.observe(snapshot.sessionId, snapshot.cueKey)
          : false;
      this.emit(snapshot.cueKey ? (fresh ? "waiting" : "skipped") : "idle");
    }
    if (!snapshot.active) {
      this.clearPlayer();
      this.emit(this.key ? "finished" : "idle");
      return;
    }
    if (!this.key || snapshot.source === undefined) {
      this.clearPlayer();
      this.emit("idle");
      return;
    }
    if (snapshot.muted) {
      this.clearPlayer();
      this.emit("skipped");
      return;
    }
    if (["finished", "skipped", "error"].includes(this.report.state)) return;
    if (!snapshot.running || snapshot.blocked || !this.ready) {
      if (this.player && this.wantsPlay) {
        this.player.pause();
        this.wantsPlay = false;
        this.emit("paused");
      }
      return;
    }
    if (!this.player) {
      const token = ++this.generation;
      try {
        const handle = this.output.create(snapshot.source, (event) => {
          if (this.disposed || token !== this.generation) return;
          if (event.error) {
            this.clearPlayer();
            this.emit(
              "error",
              "Voice couldn’t play. You can still use captions.",
            );
          } else if (event.finished) {
            this.wantsPlay = false;
            this.emit("finished");
          } else if (
            event.playing &&
            this.wantsPlay &&
            this.current?.running &&
            !this.current.blocked &&
            !this.current.muted
          )
            this.emit("playing");
        });
        if (this.disposed || token !== this.generation) {
          handle.remove();
          return;
        }
        this.player = handle;
      } catch {
        this.clearPlayer();
        this.emit("error", "Voice couldn’t play. You can still use captions.");
        return;
      }
    }
    if (!this.wantsPlay) {
      this.wantsPlay = true;
      try {
        this.player.play();
      } catch {
        this.clearPlayer();
        this.emit("error", "Voice couldn’t play. You can still use captions.");
      }
    }
  }
  retry() {
    if (
      this.disposed ||
      this.report.state !== "error" ||
      !this.current?.active ||
      !this.current.running ||
      this.current.muted ||
      this.current.blocked
    )
      return;
    this.clearPlayer();
    this.emit("waiting");
    this.update(this.current);
  }
  dispose() {
    this.disposed = true;
    this.clearPlayer();
  }
}
