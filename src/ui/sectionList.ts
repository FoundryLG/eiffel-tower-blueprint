import type { SectionRecord } from "../types.ts";
import { button, el } from "./dom.ts";

export interface SectionList {
  setActive(id: string | null): void;
  setHovered(id: string | null): void;
  focus(id: string): void;
}

export function mountSectionList(
  root: HTMLElement,
  records: readonly SectionRecord[],
  groups: readonly { label: string; ids: readonly string[] }[],
  handlers: {
    onSelect: (id: string) => void;
    onHover: (id: string | null) => void;
  },
): SectionList {
  root.replaceChildren();
  const buttons = new Map<string, HTMLButtonElement>();

  for (const group of groups) {
    const block = el("div", "section-group");
    block.setAttribute("role", "group");
    block.setAttribute("aria-label", group.label);
    block.append(el("p", "eyebrow", group.label));
    for (const id of group.ids) {
      const section = records.find((record) => record.id === id);
      if (!section) continue;
      const control = button("section-button", section.name, () => handlers.onSelect(id));
      control.addEventListener("pointerenter", () => handlers.onHover(id));
      control.addEventListener("pointerleave", () => handlers.onHover(null));
      control.addEventListener("focus", () => handlers.onHover(id));
      control.addEventListener("blur", () => handlers.onHover(null));
      block.append(control);
      buttons.set(id, control);
    }
    root.append(block);
  }

  return {
    setActive(id) {
      for (const [sectionId, control] of buttons) {
        if (sectionId === id) {
          control.setAttribute("aria-current", "true");
          control.scrollIntoView({ block: "nearest", inline: "nearest" });
        } else control.removeAttribute("aria-current");
      }
    },
    setHovered(id) {
      for (const [sectionId, control] of buttons) control.classList.toggle("hovered", sectionId === id);
    },
    focus(id) {
      buttons.get(id)?.focus({ preventScroll: false });
    },
  };
}
