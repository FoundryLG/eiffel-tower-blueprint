import "@fontsource/cormorant-garamond/latin-500.css";
import "@fontsource/cormorant-garamond/latin-600.css";
import "./style.css";
import { overviewDrawings } from "./data/drawings.ts";
import { getSection, SECTION_GROUPS, SECTION_IDS, sections, validateSections } from "./data/sections.ts";
import type { TowerView } from "./scene/view.ts";
import { mountAbout, mountIntro } from "./ui/dialogs.ts";
import { mountDrawingViewer } from "./ui/drawingViewer.ts";
import { mountPanel } from "./ui/panel.ts";
import { mountSectionList } from "./ui/sectionList.ts";

function required<T extends Element>(selector: string, type: new () => T): T {
  const node = document.querySelector(selector);
  if (!(node instanceof type)) throw new Error(`Missing ${selector}`);
  return node;
}

const viewport = required("#viewport", HTMLCanvasElement);
const header = required("#chrome", HTMLElement);
const nav = required("#section-nav", HTMLElement);
const panelRoot = required("#panel", HTMLElement);
const fallback = required("#fallback", HTMLElement);
const hoverLabel = required("#hover-label", HTMLElement);
const resetButton = required("#reset-view", HTMLButtonElement);

// The build already rejects bad data. In development, report it without blanking the page.
try {
  validateSections(SECTION_IDS);
} catch (error) {
  console.error(error);
}

let view: TowerView | null = null;
let selectedId: string | null = null;
let hoveredId: string | null = null;

const openDrawing = mountDrawingViewer(required("#drawing-viewer", HTMLDialogElement));
const panel = mountPanel(panelRoot, sections, {
  onClose: () => select(null),
  onSelect: (id) => select(id),
  onDrawing: openDrawing,
});
const list = mountSectionList(nav, sections, SECTION_GROUPS, {
  onSelect: (id) => select(id),
  onHover: (id) => setHovered(id),
});

function setHovered(id: string | null, at?: { x: number; y: number }): void {
  const record = id && at ? getSection(id) : undefined;
  hoverLabel.hidden = !record;
  if (record && at) {
    hoverLabel.textContent = record.name;
    hoverLabel.style.transform = `translate(${at.x + 14}px, ${at.y + 14}px)`;
  }
  if (hoveredId === id) return;
  hoveredId = id;
  view?.setHighlight(hoveredId, selectedId);
  list.setHovered(id);
  viewport.style.cursor = id && at ? "pointer" : "";
}

/** Space the interface covers, so the camera can centre the tower in what is left. */
function updateInsets(): void {
  const narrow = window.matchMedia("(max-width: 800px)").matches;
  const open = !panelRoot.hidden;
  view?.setInsets(
    narrow
      ? {
          top: header.offsetHeight,
          right: 0,
          bottom: open ? panelRoot.offsetHeight : nav.offsetHeight,
          left: 0,
        }
      : { top: 0, right: open ? panelRoot.offsetWidth : 0, bottom: 0, left: nav.offsetWidth },
  );
}

function select(id: string | null): void {
  const record = id ? getSection(id) : undefined;
  if (id !== null && !record) return;
  const previous = selectedId;
  // Return focus to the list if closing would otherwise strand it.
  const focusWasInPanel = panelRoot.contains(document.activeElement);
  selectedId = id;
  setHovered(null);
  panel.show(record ?? null);
  document.body.classList.toggle("panel-open", !!record);
  list.setActive(id);
  if (!id && previous && (focusWasInPanel || document.activeElement === document.body)) {
    list.focus(previous);
    setHovered(null);
  }
  view?.setHighlight(hoveredId, selectedId);
  updateInsets();
  if (id !== previous) view?.focus(id);
  writeHash(id);
}

function writeHash(id: string | null): void {
  const url = new URL(window.location.href);
  url.hash = id ? `section=${id}` : "";
  history.replaceState(null, "", url);
}

function readHash(): string | null {
  const id = new URLSearchParams(window.location.hash.replace(/^#/, "")).get("section");
  return id && getSection(id) ? id : null;
}

window.addEventListener("hashchange", () => select(readHash()));
window.addEventListener("resize", updateInsets);
window.addEventListener("keydown", (event) => {
  // An open dialog handles its own Escape.
  if (event.key !== "Escape" || document.querySelector("dialog[open]")) return;
  if (selectedId) select(null);
});
resetButton.addEventListener("click", () => {
  if (selectedId) select(null);
  else view?.focus(null);
});

required("#overview-open", HTMLButtonElement).addEventListener("click", () => {
  const drawing = overviewDrawings[0];
  if (drawing) openDrawing(drawing);
});
mountAbout(required("#about", HTMLDialogElement), required("#about-open", HTMLButtonElement));
const initial = readHash();
mountIntro(required("#intro", HTMLDialogElement), initial !== null);
select(initial);

async function load3d(): Promise<void> {
  const { startView } = await import("./scene/view.ts");
  view = startView({ canvas: viewport, onHover: setHovered, onPick: select });
  view.setHighlight(hoveredId, selectedId);
  updateInsets();
  view.focus(selectedId);
  resetButton.hidden = false;
}

load3d().catch((error: unknown) => {
  console.error(error);
  fallback.hidden = false;
  updateInsets();
});
