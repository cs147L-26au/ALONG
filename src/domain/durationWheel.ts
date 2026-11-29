export const WHEEL_ROW_HEIGHT = 44;
export const WHEEL_PADDING = WHEEL_ROW_HEIGHT * 2;
export const WHEEL_VIEWPORT_HEIGHT = WHEEL_ROW_HEIGHT * 5;
const QUIET_MS = 160;
export function wheelIndex(offset: number, count: number) {
  return Math.max(0, Math.min(count - 1, Math.round(offset / WHEEL_ROW_HEIGHT)));
}
export type WheelCallbacks = {
  commit: (value: number) => void;
  busy: (value: boolean) => void;
  align: (offset: number, animated: boolean) => void;
};
/** Commit only at rest. A quiet fallback also handles a drag with no momentum events. */
export class WheelScrollController {
  private values: readonly number[];
  private callbacks: WheelCallbacks;
  private timer: ReturnType<typeof setTimeout> | undefined;
  private active = false;
  private touching = false;
  private momentum = false;
  private correcting = false;
  private disposed = false;
  offset = 0;
  constructor(values: readonly number[], callbacks: WheelCallbacks) {
    if (!values.length) throw new Error('A duration wheel needs values.');
    this.values = values;
    this.callbacks = callbacks;
  }
  private cancelTimer() { clearTimeout(this.timer); this.timer = undefined; }
  private watchForRest() {
    this.cancelTimer();
    this.timer = setTimeout(() => this.finish(), QUIET_MS);
  }
  activate() { this.disposed = false; }
  begin() {
    if (this.disposed) return;
    this.cancelTimer(); this.touching = true; this.momentum = false; this.correcting = false;
    if (!this.active) { this.active = true; this.callbacks.busy(true); }
  }
  move(offset: number) {
    if (this.disposed) return;
    this.offset = Math.max(0, Math.min((this.values.length - 1) * WHEEL_ROW_HEIGHT, offset));
    if (this.active && !this.touching && !this.momentum) this.watchForRest();
  }
  release(offset = this.offset) {
    if (!this.active || this.disposed) return;
    this.touching = false; this.move(offset);
    if (!this.momentum) this.watchForRest();
  }
  momentumBegin() {
    if (this.active && !this.touching) {
      this.momentum = true; this.cancelTimer();
    }
  }
  momentumEnd(offset: number) {
    this.move(offset);
    if (this.active && !this.touching) { this.momentum = false; this.finish(); }
  }
  private finish() {
    this.cancelTimer();
    if (!this.active || this.touching || this.momentum || this.disposed) return;
    const index = wheelIndex(this.offset, this.values.length);
    const target = index * WHEEL_ROW_HEIGHT;
    if (Math.abs(this.offset - target) > 0.5 && !this.correcting) {
      // Native momentum has ended (or emitted no events for QUIET_MS). A slow
      // fractional drag still gets an animated snap rather than a hard stop.
      this.correcting = true;
      this.callbacks.align(target, true);
      this.watchForRest();
      return;
    }
    if (this.offset !== target) this.callbacks.align(target, false);
    this.offset = target; this.active = false; this.correcting = false;
    this.callbacks.commit(this.values[index]);
    this.callbacks.busy(false);
  }
  sync(offset: number) {
    this.cancelTimer(); this.touching = false; this.momentum = false; this.correcting = false;
    this.offset = offset;
    if (this.active) { this.active = false; this.callbacks.busy(false); }
  }
  dispose() { this.sync(this.offset); this.disposed = true; }
}
