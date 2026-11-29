import assert from "node:assert/strict";
import { test } from "node:test";
import { FIT, MAX_SCALE, panBy, zoomAt } from "../src/ui/zoom.ts";

const stage = { width: 400, height: 200 };

test("zoom stays between fit and the maximum", () => {
  assert.deepEqual(zoomAt(FIT, 0.5), FIT);
  assert.equal(zoomAt(FIT, 100).scale, MAX_SCALE);
});

test("zooming keeps the point under the pointer still", () => {
  assert.deepEqual(zoomAt(FIT, 2, { x: 50, y: -20 }), { scale: 2, x: -50, y: 20 });
});

test("panning cannot push the drawing off the stage", () => {
  assert.deepEqual(panBy(FIT, 50, 50, stage), FIT);
  assert.deepEqual(panBy({ scale: 2, x: 0, y: 0 }, 999, -999, stage), { scale: 2, x: 200, y: -100 });
});
