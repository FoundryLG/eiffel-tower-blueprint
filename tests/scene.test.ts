import assert from "node:assert/strict";
import { test } from "node:test";
import { Mesh, PerspectiveCamera, Spherical, Vector3 } from "three";
import { createClickGesture } from "../src/scene/clickGesture.ts";
import type { PointerSample } from "../src/scene/clickGesture.ts";
import { createTower } from "../src/scene/createTower.ts";
import { fitDistance, HOME, homeFrame, nearestAngle, viewOffset } from "../src/scene/framing.ts";
import { profile } from "../src/scene/profile.ts";

const at = (change: Partial<PointerSample> = {}): PointerSample => ({
  pointerId: 1,
  isPrimary: true,
  button: 0,
  x: 100,
  y: 100,
  ...change,
});
const second = (change: Partial<PointerSample> = {}) =>
  at({ pointerId: 2, isPrimary: false, x: 200, ...change });

test("a still primary press and release is a click", () => {
  const gesture = createClickGesture();
  gesture.down(at());
  assert.equal(gesture.up(at({ x: 103 })), true);
  assert.equal(gesture.active(), false);
});

test("a drag is not a click, even if it returns to the start", () => {
  const gesture = createClickGesture();
  gesture.down(at());
  gesture.move(at({ x: 150 }));
  assert.equal(gesture.up(at()), false);
});

test("right and middle buttons do not click", () => {
  for (const button of [1, 2]) {
    const gesture = createClickGesture();
    gesture.down(at({ button }));
    assert.equal(gesture.up(at({ button })), false);
  }
});

test("a pinch never clicks, whichever finger lifts first", () => {
  for (const order of [
    [at(), second()],
    [second(), at()],
  ]) {
    const gesture = createClickGesture();
    gesture.down(at());
    gesture.down(second());
    assert.deepEqual(order.map((sample) => gesture.up(sample)), [false, false]);
    assert.equal(gesture.active(), false);
  }
});

test("a cancelled pointer does not click, and the next press works", () => {
  const gesture = createClickGesture();
  gesture.down(at());
  gesture.cancel(1);
  assert.equal(gesture.up(at()), false);
  gesture.down(at());
  assert.equal(gesture.up(at()), true);
});

test("a lost release does not block later clicks", () => {
  const gesture = createClickGesture();
  gesture.down(at());
  gesture.down(at({ pointerId: 7 }));
  assert.equal(gesture.up(at({ pointerId: 7 })), true);
});

test("piers sit on the axes their ids name", () => {
  const tower = createTower();
  const expected = {
    "pier-north": new Vector3(0, 0, 1),
    "pier-east": new Vector3(-1, 0, 0),
    "pier-south": new Vector3(0, 0, -1),
    "pier-west": new Vector3(1, 0, 0),
  };
  for (const [id, axis] of Object.entries(expected)) {
    const centre = tower.boundsOf(id)!.getCenter(new Vector3()).setY(0);
    assert.ok(centre.normalize().distanceTo(axis) < 0.01, id);
  }
});

test("seen from above, the piers run clockwise from north to west", () => {
  const tower = createTower();
  // Screen coordinates for a viewer looking straight down: x right, z downward.
  const angles = ["pier-north", "pier-east", "pier-south", "pier-west"].map((id) => {
    const centre = tower.boundsOf(id)!.getCenter(new Vector3());
    return Math.atan2(centre.z, centre.x);
  });
  for (let index = 0; index < 4; index += 1) {
    // With z downward, an increasing angle turns clockwise.
    const turn = (angles[(index + 1) % 4]! - angles[index]! + Math.PI * 2) % (Math.PI * 2);
    assert.ok(Math.abs(turn - Math.PI / 2) < 0.01, `step ${index}`);
  }
});

test("each section is one drawn mesh and one click mesh", () => {
  const tower = createTower();
  assert.equal(tower.pickTarget.children.length, tower.ids.length);
  assert.equal(tower.object.children.length, tower.ids.length + 1);
});

test("framing leaves room for the interface", () => {
  const viewport = { width: 1200, height: 800 };
  const none = { top: 0, right: 0, bottom: 0, left: 0 };
  const open = { ...none, bottom: 400 };
  assert.ok(fitDistance(90, 165, 36, viewport, open) > fitDistance(90, 165, 36, viewport, none));
  assert.deepEqual(viewOffset({ top: 100, right: 420, bottom: 300, left: 20 }), { x: 200, y: 100 });
  assert.ok(Math.abs(nearestAngle(3, -3) - (Math.PI * 2 - 3)) < 1e-9);
});

test("the home view shows the whole tower", () => {
  const tower = createTower();
  tower.object.updateMatrixWorld(true);
  for (const [width, height] of [
    [1440, 800],
    [390, 600],
  ] as const) {
    const camera = new PerspectiveCamera(36, width / height, 1, 6000);
    const none = { top: 0, right: 0, bottom: 0, left: 0 };
    const home = homeFrame(profile.apexY, camera.fov, { width, height }, none);
    const target = new Vector3(0, home.targetY, 0);
    camera.position
      .setFromSpherical(new Spherical(home.radius, HOME.polar, HOME.azimuth))
      .add(target);
    camera.lookAt(target);
    camera.updateMatrixWorld();
    tower.object.traverse((object) => {
      if (!(object instanceof Mesh) || !object.material.visible) return;
      const position = object.geometry.getAttribute("position");
      for (let index = 0; index < position.count; index += 1) {
        const point = new Vector3().fromBufferAttribute(position, index);
        point.applyMatrix4(object.matrixWorld).project(camera);
        assert.ok(Math.abs(point.x) < 0.98 && Math.abs(point.y) < 0.98, object.name);
      }
    });
  }
});
