import type { SectionRecord } from "../types.ts";

export function mountSectionList(
  root: HTMLElement,
  records: readonly SectionRecord[],
  handlers: {
    onSelect: (id: string) => void;
    onHover: (id: string | null) => void;
  },
): { setActive: (id: string | null) => void } {
  root.replaceChildren();
  const buttons = new Map<string, HTMLButtonElement>();

  for (const section of records) {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = section.name;
    button.dataset.sectionId = section.id;
    button.addEventListener("click", () => handlers.onSelect(section.id));
    button.addEventListener("pointerenter", () => handlers.onHover(section.id));
    button.addEventListener("pointerleave", () => handlers.onHover(null));
    root.append(button);
    buttons.set(section.id, button);
  }

  return {
    setActive(id) {
      for (const [sectionId, button] of buttons) {
        if (sectionId === id) button.setAttribute("aria-current", "true");
        else button.removeAttribute("aria-current");
      }
    },
  };
}
