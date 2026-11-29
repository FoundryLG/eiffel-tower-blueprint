/**
 * Data contract for one clickable part of the tower.
 * Factual text stays empty until a later pass attaches a real citation.
 */

export interface Citation {
  /** Title of the page, book, or plate record that was actually consulted. */
  title: string;
  url: string;
  /** ISO date (YYYY-MM-DD) the source was opened. */
  accessed?: string;
}

/**
 * A single sourced statement.
 * `status: "todo"` must keep `value` empty. `status: "sourced"` needs a value and a citation.
 */
export interface FactField {
  status: "todo" | "sourced";
  value: string;
  source?: Citation;
}

/**
 * One archive scan stored in the repo.
 * `image` is a path relative to `public/`, for example `drawings/plate-19.jpg`.
 */
export interface DrawingRecord {
  id: string;
  title: string;
  /** Date printed on the sheet, or the publication date the archive gives. */
  date: string;
  image: string;
  /** Small version for the panel, also under `public/`. */
  thumbnail: string;
  sourceArchive: string;
  sourceUrl: string;
  license: string;
  caption: string;
  /** Credit line in the wording the source asks for. */
  credit: string;
}

export interface SectionRecord {
  id: string;
  /** Short label for the mesh group. Not a historical claim by itself. */
  name: string;
  /**
   * What this click target covers in the schematic model.
   * This describes the mesh, not the 1887–1889 works.
   */
  modelNote: string;
  heightRange: FactField;
  materials: FactField;
  constructionDates: FactField;
  /** How this part was built. Leave todo until a source is attached. */
  description: FactField;
  /** Extra sourced notes. Leave the array empty rather than guessing. */
  facts: FactField[];
  /** Verified drawing scans only. An empty array means none is attached yet. */
  drawings: DrawingRecord[];
}
