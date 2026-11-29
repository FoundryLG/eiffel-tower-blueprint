/**
 * Decides whether a pointer sequence was a click. A click is one primary-button
 * pointer that goes down and up without moving far, with no second pointer.
 * Pure state so it can be tested without a browser.
 */

export interface PointerSample {
  pointerId: number;
  /** True for the first pointer of a new touch, pen, or mouse contact. */
  isPrimary: boolean;
  button: number;
  x: number;
  y: number;
}

export interface ClickGesture {
  down(sample: PointerSample): void;
  move(sample: PointerSample): void;
  /** Returns true when this release completes a click. */
  up(sample: PointerSample): boolean;
  cancel(pointerId: number): void;
  /** True while any tracked pointer is down. */
  active(): boolean;
}

export function createClickGesture(slopPx = 6): ClickGesture {
  const pointers = new Map<number, { x: number; y: number }>();
  let spoiled = false;

  function moved(sample: PointerSample): boolean {
    const start = pointers.get(sample.pointerId);
    return !!start && Math.hypot(sample.x - start.x, sample.y - start.y) > slopPx;
  }

  return {
    down(sample) {
      // A new primary pointer starts over, which also clears any lost release.
      if (sample.isPrimary) {
        pointers.clear();
        spoiled = false;
      }
      pointers.set(sample.pointerId, { x: sample.x, y: sample.y });
      if (sample.button !== 0 || pointers.size > 1 || !sample.isPrimary) spoiled = true;
    },
    move(sample) {
      if (moved(sample)) spoiled = true;
    },
    up(sample) {
      if (!pointers.has(sample.pointerId)) return false;
      const click = !spoiled && !moved(sample);
      pointers.delete(sample.pointerId);
      return click;
    },
    cancel(pointerId) {
      if (pointers.delete(pointerId)) spoiled = true;
    },
    active() {
      return pointers.size > 0;
    },
  };
}
