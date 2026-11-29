import type { DrawingRecord } from "../types.ts";
import { button, el, externalLink, publicUrl } from "./dom.ts";
import { FIT, panBy, zoomAt } from "./zoom.ts";
import type { Transform } from "./zoom.ts";

const STEP = 1.4;
const PAN = 60;

export function mountDrawingViewer(dialog: HTMLDialogElement): (drawing: DrawingRecord) => void {
  const title = el("h2");
  title.id = "viewer-title";
  const stage = el("div", "viewer-stage");
  stage.tabIndex = 0;
  stage.setAttribute("role", "group");
  stage.setAttribute("aria-label", "Drawing. Use plus and minus to zoom, arrow keys to move.");
  const image = el("img");
  image.draggable = false;
  const failed = el("p", "gap");
  const details = el("div", "viewer-details");
  let state: Transform = FIT;

  function apply(next: Transform): void {
    // Re-clamp so zooming out never leaves the drawing off to one side.
    state = panBy(next, 0, 0, { width: stage.clientWidth, height: stage.clientHeight });
    image.style.transform = `translate(${state.x}px, ${state.y}px) scale(${state.scale})`;
    stage.classList.toggle("zoomed", state.scale > 1);
  }

  const zoom = (factor: number, point?: { x: number; y: number }): void =>
    apply(zoomAt(state, factor, point));
  const pan = (dx: number, dy: number): void =>
    apply(panBy(state, dx, dy, { width: stage.clientWidth, height: stage.clientHeight }));

  const fromCentre = (x: number, y: number): { x: number; y: number } => {
    const rect = stage.getBoundingClientRect();
    return { x: x - rect.left - rect.width / 2, y: y - rect.top - rect.height / 2 };
  };

  const toolbar = el("div", "viewer-toolbar");
  const zoomOut = button("quiet", "−", () => zoom(1 / STEP));
  zoomOut.setAttribute("aria-label", "Zoom out");
  const zoomIn = button("quiet", "+", () => zoom(STEP));
  zoomIn.setAttribute("aria-label", "Zoom in");
  toolbar.append(
    zoomOut,
    zoomIn,
    button("quiet", "Fit", () => apply(FIT)),
    button("quiet", "Close", () => dialog.close()),
  );

  const header = el("div", "viewer-header");
  header.append(title, toolbar);
  stage.append(image, failed);
  dialog.setAttribute("aria-labelledby", title.id);
  dialog.append(header, stage, details);

  image.addEventListener("error", () => {
    image.hidden = true;
    failed.hidden = false;
  });

  stage.addEventListener(
    "wheel",
    (event) => {
      event.preventDefault();
      zoom(Math.exp(-event.deltaY * 0.0015), fromCentre(event.clientX, event.clientY));
    },
    { passive: false },
  );

  // One pointer drags; two pointers pinch.
  const pointers = new Map<number, { x: number; y: number }>();
  const release = (event: PointerEvent): void => void pointers.delete(event.pointerId);
  stage.addEventListener("pointerdown", (event) => {
    if (event.button !== 0) return;
    stage.setPointerCapture(event.pointerId);
    pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
  });
  stage.addEventListener("pointermove", (event) => {
    const previous = pointers.get(event.pointerId);
    if (!previous) return;
    const point = { x: event.clientX, y: event.clientY };
    const other = [...pointers].find(([id]) => id !== event.pointerId)?.[1];
    pointers.set(event.pointerId, point);
    if (!other) {
      pan(point.x - previous.x, point.y - previous.y);
      return;
    }
    const before = Math.hypot(previous.x - other.x, previous.y - other.y);
    const after = Math.hypot(point.x - other.x, point.y - other.y);
    if (before > 0) zoom(after / before, fromCentre((point.x + other.x) / 2, (point.y + other.y) / 2));
  });
  stage.addEventListener("pointerup", release);
  stage.addEventListener("pointercancel", release);

  dialog.addEventListener("keydown", (event) => {
    const actions: Record<string, () => void> = {
      "+": () => zoom(STEP),
      "=": () => zoom(STEP),
      "-": () => zoom(1 / STEP),
      "0": () => apply(FIT),
      ArrowLeft: () => pan(PAN, 0),
      ArrowRight: () => pan(-PAN, 0),
      ArrowUp: () => pan(0, PAN),
      ArrowDown: () => pan(0, -PAN),
    };
    const action = actions[event.key];
    if (!action || event.ctrlKey || event.metaKey) return;
    event.preventDefault();
    action();
  });
  dialog.addEventListener("close", () => pointers.clear());

  return (drawing) => {
    title.textContent = drawing.title;
    image.hidden = false;
    failed.hidden = true;
    failed.textContent = `Image failed to load (${drawing.image}).`;
    image.alt = drawing.title;
    // Clear first so the previous sheet is not shown while this one loads.
    image.removeAttribute("src");
    image.src = publicUrl(drawing.image);
    details.replaceChildren(
      el("p", undefined, drawing.caption),
      el("p", "source-line", `${drawing.date}. ${drawing.sourceArchive}. License: ${drawing.license}.`),
      el("p", "source-line", `Credit: ${drawing.credit}`),
      externalLink("View at the source archive", drawing.sourceUrl),
    );
    dialog.showModal();
    apply(FIT);
    stage.focus();
  };
}
