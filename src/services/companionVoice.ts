export type VoiceSnapshot = {
  sessionId: string | null;
  cueKey: string | null;
  source: number | undefined;
  active: boolean;
  running: boolean;
  muted: boolean;
  blocked: boolean;
  canStart?: () => boolean;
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
  cueKey: string | null;
};
export type VoiceEvent = {
  playing?: boolean;
  finished?: boolean;
  skipped?: boolean;
  currentTime?: number;
  loaded?: boolean;
  buffering?: boolean;
  duration?: number;
  error?: string | null;
};
export type VoiceHandle = { play(): void; pause(): void; remove(): void };
export type VoiceOutput = {
  create(
    source: number,
    notify: (event: VoiceEvent) => void,
    options?: { canStart?: () => boolean },
  ): VoiceHandle;
};

const VOICE_START_TIMEOUT_MS = 15000;
const VOICE_PROGRESS_TIMEOUT_MS = 8000;

// Lives with AlongProvider so returning from Result cannot replay an old cue.
// Only the current session's finite cue sequence is retained.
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
  private setupError = false;
  private disposed = false;
  private wantsPlay = false;
  private playbackStarted = false;
  private lastPosition = 0;
  private watchdog: ReturnType<typeof setTimeout> | null = null;
  private watchdogVersion = 0;
  private report: VoiceReport = { state: "idle", error: null, cueKey: null };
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
    if (this.report.state === state && this.report.error === error && this.report.cueKey === this.key) return;
    this.report = { state, error, cueKey: this.key };
    this.notify(this.report);
  }
  private clearWatchdog() {
    ++this.watchdogVersion;
    if (this.watchdog !== null) clearTimeout(this.watchdog);
    this.watchdog = null;
  }
  private watchProgress() {
    this.clearWatchdog();
    const version = this.watchdogVersion;
    this.watchdog = setTimeout(() => {
      if (version !== this.watchdogVersion || this.disposed) return;
      this.watchdog = null;
      if (
        !this.current?.active || !this.current.running ||
        this.current.blocked || this.current.muted ||
        ["finished", "skipped", "error"].includes(this.report.state)
      ) return;
      // Headphone route loss can pause native audio without a finish/error
      // event. Stop it before releasing the scheduler so cues cannot overlap.
      this.clearPlayer();
      this.emit("error", "Voice couldn’t play. You can still use captions.");
    }, this.playbackStarted ? VOICE_PROGRESS_TIMEOUT_MS : VOICE_START_TIMEOUT_MS);
  }
  private recordProgress(event: VoiceEvent) {
    if (
      !this.wantsPlay || !this.current?.active || !this.current.running ||
      this.current.blocked || this.current.muted
    ) return;
    const position = event.currentTime;
    const advanced = typeof position === "number" && Number.isFinite(position) &&
      position > this.lastPosition + 0.001;
    const started = event.playing === true && !this.playbackStarted;
    if (advanced) this.lastPosition = position;
    if (started || advanced) {
      this.playbackStarted = true;
      this.watchProgress();
    }
  }
  private clearPlayer() {
    this.clearWatchdog();
    this.generation++;
    this.wantsPlay = false;
    this.playbackStarted = false;
    this.lastPosition = 0;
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
    if (ready) this.setupError = false;
    if (this.current) this.update(this.current);
  }
  setupFailed() {
    if (!this.disposed) {
      this.ready = false;
      this.setupError = true;
      this.clearPlayer();
      this.emit("error", "Voice couldn’t play. You can still use captions.");
    }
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
    if (this.setupError && !this.ready) {
      this.emit("error", "Voice couldn’t play. You can still use captions.");
      return;
    }
    if (["finished", "skipped", "error"].includes(this.report.state)) return;
    if (!snapshot.running || snapshot.blocked) {
      this.clearWatchdog();
      if (this.player && this.wantsPlay) {
        this.wantsPlay = false;
        this.player.pause();
        this.emit("paused");
      }
      return;
    }
    if (this.watchdog === null) this.watchProgress();
    if (!this.ready) {
      if (this.player && this.wantsPlay) {
        this.wantsPlay = false;
        this.player.pause();
        this.emit("paused");
      }
      return;
    }
    if (!this.player) {
      if (snapshot.canStart && !snapshot.canStart()) {
        this.clearWatchdog();
        this.emit("skipped");
        return;
      }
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
          } else if (event.skipped) {
            this.clearPlayer();
            this.emit("skipped");
          } else if (event.finished) {
            this.clearWatchdog();
            this.wantsPlay = false;
            this.emit("finished");
          } else {
            this.recordProgress(event);
            if (
              event.playing && this.wantsPlay && this.current?.running &&
              !this.current.blocked && !this.current.muted
            ) this.emit("playing");
          }
        }, { canStart: snapshot.canStart });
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
