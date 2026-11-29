import { button, el } from "./dom.ts";

/** Which ways a sideways row can still move. The tolerance absorbs fractional scroll positions. */
export function scrollRoom(scrollLeft: number, clientWidth: number, scrollWidth: number) {
  return { back: scrollLeft > 1, forward: scrollLeft + clientWidth < scrollWidth - 1 };
}

/** How far one press moves: as many whole cards as fit in view, and at least one. */
export function scrollStep(clientWidth: number, cardStep: number): number {
  return Math.max(1, Math.floor(clientWidth / cardStep)) * cardStep;
}

/**
 * Wrap a row of cards with left and right arrow buttons. An arrow shows only
 * while there is something further that way, so a row that fits has neither.
 */
export function withArrows(row: HTMLElement): HTMLElement {
  const wrap = el("div", "drawing-row");
  const arrow = (direction: -1 | 1, glyph: string, label: string) => {
    const control = button(`row-arrow ${direction < 0 ? "back" : "forward"}`, glyph, () => {
      const [first, second] = row.children as HTMLCollectionOf<HTMLElement>;
      const cardStep = first && second ? second.offsetLeft - first.offsetLeft : row.clientWidth;
      row.scrollBy({ left: direction * scrollStep(row.clientWidth, cardStep) });
    });
    control.setAttribute("aria-label", label);
    control.hidden = true;
    return control;
  };
  const back = arrow(-1, "‹", "Scroll drawings left");
  const forward = arrow(1, "›", "Scroll drawings right");

  function update(): void {
    const room = scrollRoom(row.scrollLeft, row.clientWidth, row.scrollWidth);
    const focused = document.activeElement;
    back.hidden = !room.back;
    forward.hidden = !room.forward;
    // Hiding the focused arrow would drop keyboard focus, so hand it to the other one.
    if (focused === back && back.hidden) forward.focus({ preventScroll: true });
    if (focused === forward && forward.hidden) back.focus({ preventScroll: true });
  }

  row.addEventListener("scroll", update, { passive: true });
  // Also runs once the row is first laid out.
  new ResizeObserver(update).observe(row);
  wrap.append(back, row, forward);
  return wrap;
}
