import type { Citation, FactField } from "../types.ts";

/**
 * The two volumes of Eiffel's 1900 book that the entries cite.
 * Quotes and open questions are recorded in docs/sources.md.
 */

const BOOK_URL = "https://doi.org/10.3931/e-rara-28271";
const ACCESSED = "2026-11-29";

function sourced(value: string, source: Citation): FactField {
  return { status: "sourced", value, source };
}

function atlas(value: string, where: string): FactField {
  return sourced(value, {
    title: `Eiffel, La tour de trois cents mètres (1900), plates volume, ${where}`,
    url: BOOK_URL,
    accessed: ACCESSED,
  });
}

/** A statement read from a numbered plate. */
export const plateFact = (value: string, numeral: string): FactField => atlas(value, `Plate ${numeral}`);

/** A statement resting on the printed caption of a dated construction photograph. */
export const photoFact = (value: string, caption: string): FactField =>
  atlas(value, `photograph captioned “${caption}”`);

/** A statement checked against the printed pages of the text volume. */
export const textFact = (value: string, pages: string): FactField =>
  sourced(value, {
    title: `Eiffel, La tour de trois cents mètres (1900), text volume, ${pages}`,
    url: BOOK_URL,
    accessed: ACCESSED,
  });
