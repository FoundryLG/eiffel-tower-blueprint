import type { Citation, FactField } from "../types.ts";

export interface SourceNumbers {
  /** Distinct citations in the order they are first used. Number n is `sources[n - 1]`. */
  sources: Citation[];
  /** The number to print beside a field, or undefined if it has no source. */
  numberOf(field: FactField): number | undefined;
}

/** Number the citations behind a list of fields, giving a repeated citation one number. */
export function numberSources(fields: readonly FactField[]): SourceNumbers {
  const sources: Citation[] = [];
  const numbers = new Map<string, number>();
  const key = (source: Citation) => JSON.stringify([source.title, source.url, source.accessed]);
  for (const { source } of fields) {
    if (!source || numbers.has(key(source))) continue;
    sources.push(source);
    numbers.set(key(source), sources.length);
  }
  return { sources, numberOf: ({ source }) => source && numbers.get(key(source)) };
}
