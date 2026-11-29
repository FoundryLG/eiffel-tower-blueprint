import assert from "node:assert/strict";
import { test } from "node:test";
import type { FactField } from "../src/types.ts";
import { numberSources } from "../src/ui/sourceNumbers.ts";

const cited = (title: string): FactField => ({
  status: "sourced",
  value: "A statement.",
  source: { title, url: "https://example.test/book", accessed: "2026-01-01" },
});

test("sources are numbered by first use and repeats share a number", () => {
  const fields = [cited("p. 12"), cited("Plate I"), cited("p. 12")];
  const { sources, numberOf } = numberSources(fields);
  assert.deepEqual(sources.map((source) => source.title), ["p. 12", "Plate I"]);
  assert.deepEqual(fields.map(numberOf), [1, 2, 1]);
});

test("a field without a source gets no number", () => {
  const todo: FactField = { status: "todo", value: "" };
  const { sources, numberOf } = numberSources([todo]);
  assert.equal(sources.length, 0);
  assert.equal(numberOf(todo), undefined);
});
