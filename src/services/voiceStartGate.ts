import type { VoiceEvent, VoiceHandle } from "./companionVoice.ts";

type Player = VoiceHandle & { isLoaded(): boolean };
export class VoiceStartGate implements VoiceHandle {
  private player: Player;
  private notify: (event: VoiceEvent) => void;
  private canStart?: () => boolean;
  private wanted = false;
  private requested = false;
  private started = false;
  private removed = false;

  constructor(player: Player, notify: (event: VoiceEvent) => void, canStart?: () => boolean) {
    this.player = player;
    this.notify = notify;
    this.canStart = canStart;
  }
  play() {
    if (this.removed) return;
    this.wanted = true;
    this.loaded();
  }
  pause() {
    if (this.removed) return;
    this.wanted = false;
    this.requested = false;
    this.player.pause();
  }
  remove() {
    if (this.removed) return;
    this.removed = true;
    this.wanted = false;
    this.player.remove();
  }
  loaded() {
    if (this.removed || !this.wanted || this.requested || !this.player.isLoaded()) return;
    if (!this.started && this.canStart && !this.canStart()) {
      this.wanted = false;
      this.notify({ skipped: true });
      return;
    }
    this.requested = true;
    this.started = true;
    try { this.player.play(); }
    catch {
      this.requested = false;
      this.wanted = false;
      this.notify({ error: "Playback could not start" });
    }
  }
}
