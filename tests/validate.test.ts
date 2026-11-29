import assert from "node:assert/strict";
import { test } from "node:test";
import { SECTION_GROUPS, SECTION_IDS, sections, validateSections } from "../src/data/sections.ts";
import type { DrawingRecord, FactField, SectionRecord } from "../src/types.ts";

// Test fixtures only. None of this is real data.
const drawing: DrawingRecord = {
  id: "fixture",
  title: "Fixture",
  date: "Fixture",
  image: "drawings/fixture.png",
  sourceArchive: "Fixture",
  sourceUrl: "https://example.test/item",
  license: "Fixture",
  caption: "Fixture",
};
const sourced: FactField = {
  status: "sourced",
  value: "Fixture",
  source: { title: "Fixture", url: "https://example.test/page", accessed: "2000-01-01" },
};

function withFirst(change: Partial<SectionRecord>): SectionRecord[] {
  return sections.map((section, index) => (index === 0 ? { ...section, ...change } : section));
}

function rejects(change: Partial<SectionRecord>, message: RegExp): void {
  assert.throws(() => validateSections(SECTION_IDS, withFirst(change)), message);
}

test("the shipped data is valid", () => {
  validateSections(SECTION_IDS);
});

test("a complete fact and drawing are accepted", () => {
  validateSections(SECTION_IDS, withFirst({ materials: sourced, drawings: [drawing] }));
});

test("facts need a value and a web citation", () => {
  rejects({ materials: { status: "todo", value: "guess" } }, /marked todo/);
  rejects({ materials: { status: "sourced", value: "x" } }, /without a citation/);
  rejects({ materials: { ...sourced, value: " " } }, /value is empty/);
  rejects(
    { materials: { ...sourced, source: { title: "x", url: "javascript:alert(1)" } } },
    /not http/,
  );
  rejects(
    { materials: { ...sourced, source: { title: "x", url: "https://example.test", accessed: "May" } } },
    /YYYY-MM-DD/,
  );
});

test("drawings need ids, safe paths, and web sources", () => {
  rejects({ drawings: [{ ...drawing, id: "" }] }, /missing id/);
  rejects({ drawings: [drawing, drawing] }, /reuses a drawing id/);
  rejects({ drawings: [{ ...drawing, license: "" }] }, /missing license/);
  rejects({ drawings: [{ ...drawing, image: "drawings/../x.png" }] }, /under drawings/);
  rejects({ drawings: [{ ...drawing, image: "https://example.test/x.png" }] }, /under drawings/);
  rejects({ drawings: [{ ...drawing, sourceUrl: "ftp://example.test" }] }, /not http/);
});

test("mesh and data ids must match", () => {
  assert.throws(() => validateSections(SECTION_IDS.slice(1)), /No mesh for/);
  assert.throws(() => validateSections([...SECTION_IDS, "extra"]), /not in the section data/);
  assert.throws(() => validateSections(SECTION_IDS, sections.slice(1)), /No data record/);
});

test("every section is listed in exactly one group", () => {
  const grouped = SECTION_GROUPS.flatMap((group) => group.ids);
  assert.deepEqual([...grouped].sort(), [...SECTION_IDS].sort());
});
