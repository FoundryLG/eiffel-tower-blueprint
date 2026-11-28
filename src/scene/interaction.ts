import { Raycaster, Vector2 } from "three";
import type { Camera, Object3D } from "three";
import { sectionIdFromObject } from "./geometry.ts";

const DRAG_SLOP_PX = 6;

export function bindPicking(options: {
  canvas: HTMLCanvasElement;
  camera: Camera;
  target: Object3D;
  onHover: (id: string | null) => void;
  onPick: (id: string | null) => void;
}): void {
  const raycaster = new Raycaster();
  const pointer = new Vector2();
  let tracking = false;
  let downX = 0;
  let downY = 0;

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
    const hits = raycaster.intersectObject(options.target, true);
    const first = hits[0];
    if (!first) return null;
    return sectionIdFromObject(first.object);
  }

  options.canvas.addEventListener("pointermove", (event) => {
    options.onHover(pick(event));
  });

  options.canvas.addEventListener("pointerleave", () => {
    options.onHover(null);
  });

  options.canvas.addEventListener("pointerdown", (event) => {
    tracking = true;
    downX = event.clientX;
    downY = event.clientY;
  });

  window.addEventListener("pointerup", (event) => {
    if (!tracking) return;
    tracking = false;
    const dx = event.clientX - downX;
    const dy = event.clientY - downY;
    if (dx * dx + dy * dy > DRAG_SLOP_PX * DRAG_SLOP_PX) return;
    options.onPick(pick(event));
  });
}
