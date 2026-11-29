import type { DrawingRecord, FactField, SectionRecord } from "../types.ts";
import { button, el, externalLink, publicUrl } from "./dom.ts";
import { withArrows } from "./drawingRow.ts";
import { numberSources, type SourceNumbers } from "./sourceNumbers.ts";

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

    wrap.append(el("h3", undefined, "Drawings"), renderDrawings(section));

    // Listed in reading order, so the numbers count up down the panel.
    const numbers = numberSources([
      ...FACTS.map((fact) => section[fact.key]),
      section.description,
      ...section.facts,
    ]);

    wrap.append(el("h3", undefined, "Specifications"));
    const list = el("dl");
    for (const fact of FACTS) {
      const row = el("div");
      const value = el("dd");
      renderFact(value, section[fact.key], numbers);
      row.append(el("dt", undefined, fact.label), value);
      list.append(row);
    }
    wrap.append(list);

    wrap.append(el("h3", undefined, "How it was built"));
    const description = el("div", "prose");
    renderFact(description, section.description, numbers);
    wrap.append(description);

    if (section.facts.length > 0) {
      const items = el("ul", "fact-list");
      for (const fact of section.facts) {
        const item = el("li");
        renderFact(item, fact, numbers);
        items.append(item);
      }
      wrap.append(el("h3", undefined, "Other facts"), items);
    }

    if (numbers.sources.length > 0) {
      wrap.append(el("h3", undefined, "Sources"), renderSources(numbers));
    }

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
      // The title is cut to two lines; hovering shows the rest, as does the viewer.
      card.title = drawing.title;
      card.append(image, el("strong", undefined, drawing.title), el("span", undefined, drawing.date));
      grid.append(card);
    }
    return withArrows(grid);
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

function renderFact(parent: HTMLElement, field: FactField, numbers: SourceNumbers): void {
  if (field.status === "todo") {
    parent.append(el("span", "todo", TODO_LABEL));
    return;
  }
  const value = el("p", "fact-value", field.value);
  const number = numbers.numberOf(field);
  if (number !== undefined) {
    // Hold the number on the same line as the last word.
    const split = field.value.lastIndexOf(" ") + 1;
    const end = el("span", "fact-end", field.value.slice(split));
    end.append(renderMarker(number));
    value.replaceChildren(field.value.slice(0, split), end);
  }
  parent.append(value);
}

/**
 * Superscript number that jumps to its entry under Sources. A button rather than a
 * link, because the address hash already selects the section.
 */
function renderMarker(number: number): HTMLElement {
  const marker = el("sup");
  const jump = button("source-marker", String(number), () => {
    const target = document.getElementById(sourceId(number));
    target?.scrollIntoView({ block: "nearest" });
    target?.focus({ preventScroll: true });
  });
  jump.setAttribute("aria-label", `Source ${number}`);
  marker.append(jump);
  return marker;
}

function renderSources({ sources }: SourceNumbers): HTMLElement {
  const list = el("ol", "sources");
  sources.forEach((source, index) => {
    const item = el("li");
    item.id = sourceId(index + 1);
    item.tabIndex = -1;
    item.append(externalLink(source.title, source.url));
    if (source.accessed) item.append(` (accessed ${source.accessed})`);
    list.append(item);
  });
  return list;
}

function sourceId(number: number): string {
  return `source-${number}`;
}
