import { Fog, Spherical, Vector3 } from "three";
import type { Box3, PerspectiveCamera, Scene } from "three";
import type { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { fitDistance, HOME, homeFrame, nearestAngle, viewOffset } from "./framing.ts";
import type { Insets } from "./framing.ts";
import { profile } from "./profile.ts";

const DURATION_MS = 900;

/** Viewing angle that shows each pier from its own side. */
const PIER_AZIMUTH: Record<string, number> = {
  "pier-north": 0.35,
  "pier-east": Math.PI / 2 - 0.35,
  "pier-south": Math.PI - 0.35,
  "pier-west": -Math.PI / 2 + 0.35,
};

interface Pose {
  target: Vector3;
  radius: number;
  azimuth: number;
  polar: number;
}

export interface CameraRig {
  /** Move to a section, or to the whole tower when `bounds` is null. */
  focus(id: string | null, bounds: Box3 | null): void;
  setInsets(insets: Insets): void;
  update(now: number): void;
}

export function createCameraRig(
  camera: PerspectiveCamera,
  controls: OrbitControls,
  scene: Scene,
  canvas: HTMLCanvasElement,
): CameraRig {
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  let insets: Insets = { top: 0, right: 0, bottom: 0, left: 0 };
  let current: { id: string | null; bounds: Box3 | null } = { id: null, bounds: null };
  let tween: { from: Pose; to: Pose; start: number | null } | null = null;
  let userMoved = false;
  // The view offset eases toward its target so opening the panel does not jump.
  let offset: { x: number; y: number } | null = null;

  function readPose(): Pose {
    const offset = new Spherical().setFromVector3(camera.position.clone().sub(controls.target));
    return { target: controls.target.clone(), radius: offset.radius, azimuth: offset.theta, polar: offset.phi };
  }

  function applyPose(pose: Pose): void {
    controls.target.copy(pose.target);
    camera.position
      .setFromSpherical(new Spherical(pose.radius, pose.polar, pose.azimuth))
      .add(pose.target);
    camera.lookAt(pose.target);
  }

  function poseFor(id: string | null, bounds: Box3 | null): Pose {
    const viewport = { width: canvas.clientWidth, height: Math.max(1, canvas.clientHeight) };
    const now = readPose();
    if (!id || !bounds) {
      const home = homeFrame(profile.apexY, camera.fov, viewport, insets);
      return { ...HOME, target: new Vector3(0, home.targetY, 0), radius: home.radius };
    }
    const size = bounds.getSize(new Vector3());
    const halfWidth = Math.max(size.x, size.z) / 2;
    const halfHeight = size.y / 2;
    const distance = fitDistance(halfWidth, halfHeight, camera.fov, viewport, insets, 1.35);
    return {
      target: bounds.getCenter(new Vector3()),
      // Add the half-width so the near side of a deep section stays in front.
      radius: Math.max(70, distance + halfWidth * 0.5),
      azimuth: PIER_AZIMUTH[id] ?? now.azimuth,
      polar: id.startsWith("platform") || id === "summit" ? 1.28 : HOME.polar,
    };
  }

  function go(animate: boolean): void {
    const to = poseFor(current.id, current.bounds);
    controls.maxDistance = Math.max(900, to.radius * 1.4);
    scene.fog = new Fog(0x0b0a09, controls.maxDistance * 0.8, controls.maxDistance * 2.2);
    userMoved = false;
    if (!animate || reducedMotion.matches) {
      tween = null;
      applyPose(to);
      controls.update();
      return;
    }
    const from = readPose();
    to.azimuth = nearestAngle(from.azimuth, to.azimuth);
    tween = { from, to, start: null };
  }

  function applyViewOffset(): void {
    const width = canvas.clientWidth;
    const height = Math.max(1, canvas.clientHeight);
    const { x, y } = viewOffset(insets);
    const ease = offset && !reducedMotion.matches ? 0.14 : 1;
    offset ??= { x, y };
    offset.x += (x - offset.x) * ease;
    offset.y += (y - offset.y) * ease;
    camera.setViewOffset(width, height, offset.x, offset.y, width, height);
  }

  controls.addEventListener("start", () => {
    tween = null;
    userMoved = true;
  });

  go(false);

  return {
    focus(id, bounds) {
      current = { id, bounds };
      go(true);
    },
    setInsets(next) {
      insets = next;
      // Reframe for the new space unless the visitor has taken over the camera.
      if (tween || !userMoved) go(true);
    },
    update(now) {
      applyViewOffset();
      if (!tween) {
        controls.update();
        return;
      }
      tween.start ??= now;
      const t = Math.min(1, (now - tween.start) / DURATION_MS);
      const eased = t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2;
      const { from, to } = tween;
      const mix = (a: number, b: number): number => a + (b - a) * eased;
      applyPose({
        target: from.target.clone().lerp(to.target, eased),
        radius: mix(from.radius, to.radius),
        azimuth: mix(from.azimuth, to.azimuth),
        polar: mix(from.polar, to.polar),
      });
      if (t === 1) {
        tween = null;
        controls.update();
      }
    },
  };
}
