import "./style.css";
import { getSection, sections, validateSections } from "./data/sections.ts";
import { createScene } from "./scene/createScene.ts";
import { createTower } from "./scene/createTower.ts";
import { bindPicking } from "./scene/interaction.ts";
import { mountPanel } from "./ui/panel.ts";
import { mountSectionList } from "./ui/sectionList.ts";

const canvas = document.querySelector("#viewport");
const nav = document.querySelector("#section-nav");
const panelRoot = document.querySelector("#panel");
const fallback = document.querySelector("#fallback");

if (!(canvas instanceof HTMLCanvasElement)) throw new Error("Missing #viewport canvas");
if (!(nav instanceof HTMLElement)) throw new Error("Missing #section-nav");
if (!(panelRoot instanceof HTMLElement)) throw new Error("Missing #panel");
if (!(fallback instanceof HTMLElement)) throw new Error("Missing #fallback");

const viewport: HTMLCanvasElement = canvas;

const tower = createTower();
validateSections(tower.ids);

let selectedId: string | null = null;
let hoveredId: string | null = null;

const panel = mountPanel(panelRoot, () => select(null));
const list = mountSectionList(nav, sections, {
  onSelect: (id) => select(id),
  onHover: (id) => setHovered(id),
});

function setHovered(id: string | null): void {
  if (hoveredId === id) return;
  hoveredId = id;
  tower.setHighlight(hoveredId, selectedId);
  viewport.style.cursor = id ? "pointer" : "";
}

function select(id: string | null): void {
  if (id !== null && !getSection(id)) return;
  selectedId = id;
  tower.setHighlight(hoveredId, selectedId);
  panel.show(id ? getSection(id) ?? null : null);
  list.setActive(id);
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
window.addEventListener("keydown", (event) => {
  if (event.key === "Escape") select(null);
});

try {
  const view = createScene(viewport);
  view.scene.add(tower.object);
  bindPicking({
    canvas: viewport,
    camera: view.camera,
    target: tower.object,
    onHover: setHovered,
    onPick: select,
  });
  view.renderer.setAnimationLoop(() => {
    view.controls.update();
    view.renderer.render(view.scene, view.camera);
  });
  select(readHash());
} catch (error) {
  console.error(error);
  fallback.hidden = false;
  select(readHash());
}
