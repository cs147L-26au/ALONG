type Callbacks = {
  stop: (callback?: (position: number) => void) => void;
  move: (position: number) => void;
  settle: (position: number) => void;
  select: (index: number) => void;
  dragging: (active: boolean) => void;
};

export function isCompanionSwipe(dx: number, dy: number, touches: number) {
  return touches === 1 && Math.abs(dx) > 8 && Math.abs(dx) > Math.abs(dy) * 1.4;
}

const wrap = (position: number) => ((position % 3) + 3) % 3;
export function companionLayers(position: number): number[] {
  const depth = [0, 1, 2].map(index => {
    const relative = wrap(position - index);
    return relative <= 1 ? 1 - relative : relative >= 2 ? relative - 2 : 0;
  });
  const order = [0, 1, 2].sort((a, b) => depth[a] - depth[b] || a - b);
  const layers = [0, 0, 0];
  order.forEach((index, rank) => { layers[index] = rank + 1; });
  return layers;
}

export function nearestCompanionPosition(current: number, target: number) {
  return target + Math.round((current - target) / 3) * 3;
}
type Drag = {
  width: number;
  origin: number | null;
  dx: number;
  release: { vx: number } | null;
};

// Gesture decisions stay independent of rendering. Native position reads can
// arrive after release or a new tap; only the current drag may use that result.
export class CompanionCarousel {
  private target: number;
  private callbacks: Callbacks;
  private drag: Drag | null = null;
  private active = true;

  constructor(index: number, callbacks: Callbacks) {
    this.target = index;
    this.callbacks = callbacks;
  }

  begin(width: number) {
    if (!this.active) return;
    const drag: Drag = { width: Math.max(1, width), origin: null, dx: 0, release: null };
    this.drag = drag;
    this.callbacks.dragging(true);
    this.callbacks.stop(position => {
      if (!this.active || this.drag !== drag) return;
      drag.origin = position;
      this.move(drag.dx);
      if (drag.release) this.release(drag.dx, drag.release.vx);
    });
  }

  move(dx: number) {
    const drag = this.drag;
    if (!drag) return;
    drag.dx = dx;
    if (drag.origin !== null) {
      const progress = Math.max(-1, Math.min(1, -dx / (drag.width * 0.55)));
      this.callbacks.move(drag.origin + progress);
    }
  }

  release(dx: number, vx: number) {
    const drag = this.drag;
    if (!drag) return;
    this.move(dx);
    if (drag.origin === null) {
      drag.release = { vx };
      return;
    }
    const distance = Math.min(64, Math.max(32, drag.width * 0.16));
    const flick = Math.abs(dx) >= 12 && Math.abs(vx) >= 0.45;
    const direction = flick ? -Math.sign(vx) : Math.abs(dx) >= distance ? -Math.sign(dx) : 0;
    const target = direction ? Math.round(drag.origin) + direction : this.target;
    this.finish(target, true);
  }

  cancel() {
    if (this.active) this.finish(this.target, false);
  }

  choose(index: number) {
    const delta = wrap(index - wrap(this.target) + 1) - 1;
    this.finish(this.target + delta, true);
  }

  step(offset: number) {
    this.finish(this.target + offset, true);
  }

  sync(index: number) {
    if (index === wrap(this.target)) return;
    const delta = wrap(index - wrap(this.target) + 1) - 1;
    this.finish(this.target + delta, false);
  }

  private finish(target: number, publish: boolean) {
    if (!this.active) return;
    const changed = wrap(target) !== wrap(this.target);
    this.drag = null;
    this.target = target;
    this.callbacks.dragging(false);
    this.callbacks.settle(target);
    if (publish && changed) this.callbacks.select(wrap(target));
  }

  activate() { this.active = true; }

  dispose() {
    this.active = false;
    this.drag = null;
    this.callbacks.stop();
  }
}
