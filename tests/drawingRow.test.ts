import assert from "node:assert/strict";
import { test } from "node:test";
import { scrollRoom, scrollStep } from "../src/ui/drawingRow.ts";

test("arrows follow the room left in each direction", () => {
  assert.deepEqual(scrollRoom(0, 360, 800), { back: false, forward: true });
  assert.deepEqual(scrollRoom(200, 360, 800), { back: true, forward: true });
  assert.deepEqual(scrollRoom(439.5, 360, 800), { back: true, forward: false });
  assert.deepEqual(scrollRoom(0, 360, 360), { back: false, forward: false });
});

test("a press moves by the whole cards in view, at least one", () => {
  assert.equal(scrollStep(356, 148), 296);
  assert.equal(scrollStep(100, 148), 148);
});
