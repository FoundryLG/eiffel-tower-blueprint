import type { DrawingRecord, FactField, SectionRecord } from "../types.ts";
import { button, el, externalLink, publicUrl } from "./dom.ts";

const FACTS: { key: "heightRange" | "materials" | "constructionDates"; label: string }[] = [
  { key: "heightRange", label: "Height range" },
  { key: "materials", label: "Materials" },
  { key: "constructionDates", label: "Construction dates" },
];

const TODO_LABEL = "Not yet sourced";

export interface Panel {
  /** Render a section and move focus into the panel, or hide it with null. */
  show(section: SectionRecord | null): void;
}

export function mountPanel(
  root: HTMLElement,
  records: readonly SectionRecord[],
  handlers: {
    onClose: () => void;
    onSelect: (id: string) => void;
    onDrawing: (drawing: DrawingRecord) => void;
  },
): Panel {
  root.setAttribute("aria-labelledby", "panel-title");
  let openId: string | null = null;

  function show(section: SectionRecord | null): void {
    const nextId = section?.id ?? null;
    if (nextId === openId) return;
    openId = nextId;
    // Remember a Previous/Next press so focus stays on that button.
    const active = document.activeElement;
    const keep = active instanceof HTMLElement && root.contains(active) ? active.dataset.focusKey : undefined;
    root.hidden = section === null;
    root.replaceChildren();
    if (!section) return;
    root.append(renderPanel(section));
    root.scrollTop = 0;
    const next = keep ? root.querySelector<HTMLElement>(`[data-focus-key="${keep}"]`) : null;
    (next ?? root.querySelector<HTMLElement>("#panel-title"))?.focus({ preventScroll: true });
  }

  function renderPanel(section: SectionRecord): HTMLElement {
    const wrap = el("div", "panel-body");
    const index = records.findIndex((record) => record.id === section.id);

    const header = el("div", "panel-header");
    const titles = el("div");
    titles.append(el("p", "eyebrow", `Section ${index + 1} of ${records.length}`));
    const heading = el("h2", undefined, section.name);
    heading.id = "panel-title";
    heading.tabIndex = -1;
    titles.append(heading);
    header.append(titles, button("quiet", "Close", handlers.onClose));
    wrap.append(header, el("p", "model-note", section.modelNote));

    if (sectionIsIncomplete(section)) {
      wrap.append(
        el(
          "p",
          "banner",
          "This entry is still being researched. Facts and drawings appear only once a source has been checked.",
        ),
      );
    }

    const list = el("dl");
    for (const fact of FACTS) {
      const row = el("div");
      const value = el("dd");
      renderFact(value, section[fact.key]);
      row.append(el("dt", undefined, fact.label), value);
      list.append(row);
    }
    wrap.append(list);

    wrap.append(el("h3", undefined, "How it was built"));
    const description = el("div", "prose");
    renderFact(description, section.description);
    wrap.append(description);

    if (section.facts.length > 0) {
      const items = el("ul", "fact-list");
      for (const fact of section.facts) {
        const item = el("li");
        renderFact(item, fact);
        items.append(item);
      }
      wrap.append(el("h3", undefined, "Other facts"), items);
    }

    wrap.append(el("h3", undefined, "Drawings"), renderDrawings(section));
    wrap.append(renderPager(index));
    return wrap;
  }

  function renderPager(index: number): HTMLElement {
    const pager = el("div", "pager");
    for (const [key, step, label] of [
      ["previous", -1, "Previous"],
      ["next", 1, "Next"],
    ] as const) {
      const record = records[(index + step + records.length) % records.length]!;
      const control = button("pager-button", "", () => handlers.onSelect(record.id));
      control.dataset.focusKey = key;
      control.append(el("span", "eyebrow", label), el("span", undefined, record.name));
      pager.append(control);
    }
    return pager;
  }

  function renderDrawings(section: SectionRecord): HTMLElement {
    if (section.drawings.length === 0) {
      return el("p", "gap empty-drawings", "No verified drawing is attached to this section yet.");
    }
    const grid = el("div", "drawings");
    for (const drawing of section.drawings) {
      const card = button("drawing-card", "", () => handlers.onDrawing(drawing));
      const image = el("img");
      image.src = publicUrl(drawing.thumbnail);
      image.alt = "";
      image.loading = "lazy";
      image.addEventListener("error", () => {
        image.replaceWith(el("span", "gap", `Image failed to load (${drawing.thumbnail}).`));
      });
      card.append(image, el("strong", undefined, drawing.title), el("span", undefined, drawing.date));
      grid.append(card);
    }
    return grid;
  }

  return { show };
}

function sectionIsIncomplete(section: SectionRecord): boolean {
  const fields = [
    section.heightRange,
    section.materials,
    section.constructionDates,
    section.description,
    ...section.facts,
  ];
  return fields.some((field) => field.status === "todo") || section.drawings.length === 0;
}

function renderFact(parent: HTMLElement, field: FactField): void {
  if (field.status === "todo") {
    parent.append(el("span", "todo", TODO_LABEL));
    return;
  }
  parent.append(el("p", "fact-value", field.value));
  if (!field.source) return;
  const line = el("p", "source-line");
  line.append("Source: ", externalLink(field.source.title, field.source.url));
  if (field.source.accessed) line.append(` (accessed ${field.source.accessed})`);
  parent.append(line);
}
