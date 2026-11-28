import type { DrawingRecord, FactField, SectionRecord } from "../types.ts";

const FACTS: { key: "heightRange" | "materials" | "constructionDates"; label: string }[] = [
  { key: "heightRange", label: "Height range" },
  { key: "materials", label: "Materials" },
  { key: "constructionDates", label: "Construction dates" },
];

const TODO_LABEL = "TODO — not yet sourced";

export function mountPanel(
  root: HTMLElement,
  onClose: () => void,
): { show: (section: SectionRecord | null) => void } {
  root.setAttribute("aria-labelledby", "panel-title");
  let openId: string | null = null;

  function show(section: SectionRecord | null): void {
    const nextId = section?.id ?? null;
    if (nextId === openId && nextId !== null) return;
    openId = nextId;
    root.hidden = section === null;
    root.classList.toggle("open", section !== null);
    root.replaceChildren();
    if (!section) return;
    root.append(renderPanel(section, () => {
      openId = null;
      onClose();
    }));
  }

  return { show };
}

function renderPanel(section: SectionRecord, onClose: () => void): HTMLElement {
  const wrap = el("div", "panel-body");

  const header = el("div", "panel-header");
  const titles = el("div");
  titles.append(el("p", "eyebrow", "Section"));
  const heading = el("h2", undefined, section.name);
  heading.id = "panel-title";
  titles.append(heading);
  titles.append(el("p", "model-note", section.modelNote));
  const close = el("button", "close", "Close") as HTMLButtonElement;
  close.type = "button";
  close.addEventListener("click", onClose);
  header.append(titles, close);

  wrap.append(header);

  if (sectionIsIncomplete(section)) {
    wrap.append(
      el(
        "p",
        "banner",
        "Historical facts and drawings for this section are not filled in. Empty fields are TODO on purpose.",
      ),
    );
  }

  const list = el("dl");
  for (const fact of FACTS) {
    const row = el("div");
    row.append(el("dt", undefined, fact.label));
    const value = el("dd");
    renderFact(value, section[fact.key]);
    row.append(value);
    list.append(row);
  }
  wrap.append(list);

  wrap.append(el("h3", undefined, "How it was built"));
  const description = el("div", "prose");
  renderFact(description, section.description);
  wrap.append(description);

  wrap.append(el("h3", undefined, "Other facts"));
  if (section.facts.length === 0) {
    wrap.append(el("p", "gap", "None added."));
  } else {
    const items = el("ul", "fact-list");
    for (const fact of section.facts) {
      const item = el("li");
      renderFact(item, fact);
      items.append(item);
    }
    wrap.append(items);
  }

  wrap.append(el("h3", undefined, "Drawings"));
  wrap.append(renderDrawings(section));
  return wrap;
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
  line.append("Source: ");
  const link = el("a", undefined, field.source.title) as HTMLAnchorElement;
  link.href = field.source.url;
  link.target = "_blank";
  link.rel = "noreferrer noopener";
  line.append(link);
  if (field.source.accessed) {
    line.append(` (accessed ${field.source.accessed})`);
  }
  parent.append(line);
}

function renderDrawings(section: SectionRecord): HTMLElement {
  if (section.drawings.length === 0) {
    return el(
      "p",
      "gap",
      "No verified drawing is attached to this section. Add a public-domain scan under public/drawings and a DrawingRecord in src/data/sections.ts, or leave this empty if none has been checked.",
    );
  }

  const stack = el("div", "drawings");
  for (const drawing of section.drawings) {
    stack.append(renderDrawing(drawing));
  }
  return stack;
}

function renderDrawing(drawing: DrawingRecord): HTMLElement {
  const figure = el("figure");
  const image = el("img") as HTMLImageElement;
  image.src = publicUrl(drawing.image);
  image.alt = drawing.title;
  image.addEventListener("error", () => {
    image.replaceWith(el("p", "gap", `Image failed to load (${drawing.image}).`));
  });
  const caption = el("figcaption");
  caption.append(el("strong", undefined, drawing.title));
  caption.append(el("span", undefined, drawing.date));
  caption.append(el("span", undefined, drawing.caption));
  caption.append(el("span", undefined, `${drawing.sourceArchive}. License: ${drawing.license}.`));
  const link = el("a", undefined, "Source") as HTMLAnchorElement;
  link.href = drawing.sourceUrl;
  link.target = "_blank";
  link.rel = "noreferrer noopener";
  caption.append(link);
  figure.append(image, caption);
  return figure;
}

function publicUrl(path: string): string {
  const base = import.meta.env.BASE_URL;
  const prefix = base.endsWith("/") ? base : `${base}/`;
  return `${prefix}${path.replace(/^\//, "")}`;
}

function el<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  className?: string,
  text?: string,
): HTMLElementTagNameMap[K] {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}
