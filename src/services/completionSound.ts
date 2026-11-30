import { sessionSettings, type Session } from "../domain/session.ts";
import type { VoiceHandle } from "./companionVoice.ts";

export type CompletionOutput = {
  stopSpeech(): void;
  prepare(): Promise<void>;
  create(onEnded: () => void): VoiceHandle;
};

// The provider owns the chime across the transition from Session to Result.
export class CompletionSound {
  private output: CompletionOutput | null = null;
  private lastOccurrence: string | null = null;
  private player: VoiceHandle | null = null;
  private generation = 0;

  attach(output: CompletionOutput) {
    this.output = output;
    return () => {
      if (this.output === output) this.output = null;
    };
  }

  stop() {
    this.generation++;
    const player = this.player;
    this.player = null;
    if (player) {
      try { player.pause(); } catch {}
      try { player.remove(); } catch {}
    }
  }

  async complete(session: Session, foreground: boolean) {
    if (session.status !== "completed" || session.durationSeconds === null ||
        session.elapsedSeconds < session.durationSeconds) return;
    const occurrence = `${session.id}:${session.continuationCount ?? 0}`;
    if (this.lastOccurrence === occurrence) return;
    this.lastOccurrence = occurrence;
    this.stop();

    const output = this.output;
    if (!output) return;
    const generation = this.generation;
    const stopCurrent = () => {
      if (generation === this.generation) this.stop();
    };
    try {
      output.stopSpeech();
      if (!foreground || sessionSettings(session).muted) return;
      await output.prepare();
      if (generation !== this.generation) return;
      const player = output.create(stopCurrent);
      if (generation !== this.generation) {
        player.remove();
        return;
      }
      this.player = player;
      player.play();
    } catch {
      stopCurrent();
    }
  }
}
