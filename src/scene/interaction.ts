import { Raycaster, Vector2 } from "three";
import type { Camera, Object3D } from "three";
import { createClickGesture } from "./clickGesture.ts";
import type { PointerSample } from "./clickGesture.ts";
import { sectionIdFromObject } from "./geometry.ts";

export interface ScreenPoint {
  x: number;
  y: number;
}

export function bindPicking(options: {
  canvas: HTMLCanvasElement;
  camera: Camera;
  target: Object3D;
  onHover: (id: string | null, at?: ScreenPoint) => void;
  onPick: (id: string | null) => void;
}): void {
  const raycaster = new Raycaster();
  const pointer = new Vector2();
  const gesture = createClickGesture();

  function pick(event: PointerEvent): string | null {
    const rect = options.canvas.getBoundingClientRect();
    const inside =
      event.clientX >= rect.left &&
      event.clientX <= rect.right &&
      event.clientY >= rect.top &&
      event.clientY <= rect.bottom;
    if (!inside || rect.width === 0 || rect.height === 0) return null;

    pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(pointer, options.camera);
    const first = raycaster.intersectObject(options.target, true)[0];
    return first ? sectionIdFromObject(first.object) : null;
  }

  const sample = (event: PointerEvent): PointerSample => ({
    pointerId: event.pointerId,
    isPrimary: event.isPrimary,
    button: event.button,
    x: event.clientX,
    y: event.clientY,
  });

  options.canvas.addEventListener("pointerdown", (event) => {
    gesture.down(sample(event));
    options.onHover(null);
  });

  options.canvas.addEventListener("pointermove", (event) => {
    // No hover work while dragging, and touch has no hover.
    if (gesture.active() || event.pointerType === "touch") return;
    options.onHover(pick(event), { x: event.clientX, y: event.clientY });
  });

  options.canvas.addEventListener("pointerleave", () => options.onHover(null));

  window.addEventListener("pointermove", (event) => gesture.move(sample(event)));
  window.addEventListener("pointercancel", (event) => gesture.cancel(event.pointerId));
  window.addEventListener("pointerup", (event) => {
    if (gesture.up(sample(event))) options.onPick(pick(event));
  });
}
