/** Camera framing math, kept free of three.js so it is easy to test. */

/** Screen space, in CSS pixels, covered by interface on each side. */
export interface Insets {
  top: number;
  right: number;
  bottom: number;
  left: number;
}

export interface Viewport {
  width: number;
  height: number;
}

/** Shift for `PerspectiveCamera.setViewOffset` that centres content in the clear area. */
export function viewOffset(insets: Insets): { x: number; y: number } {
  return { x: (insets.right - insets.left) / 2, y: (insets.bottom - insets.top) / 2 };
}

/**
 * Distance at which a box of `halfWidth` x `halfHeight` fits the clear area.
 * `fov` is the camera's vertical field of view in degrees.
 */
export function fitDistance(
  halfWidth: number,
  halfHeight: number,
  fov: number,
  viewport: Viewport,
  insets: Insets,
  margin = 1.15,
): number {
  const tangent = Math.tan((fov * Math.PI) / 360);
  const clearWidth = Math.max(80, viewport.width - insets.left - insets.right);
  const clearHeight = Math.max(80, viewport.height - insets.top - insets.bottom);
  const byHeight = halfHeight / (tangent * (clearHeight / viewport.height));
  const byWidth = halfWidth / (tangent * (clearWidth / viewport.height));
  return Math.max(byHeight, byWidth) * margin;
}

export const HOME = { azimuth: 0.36, polar: 1.43 };

/**
 * Where the camera looks, and from how far, to show the whole tower. The view
 * tilts down, so the near legs need extra distance and a lower target.
 */
export function homeFrame(
  apexY: number,
  fov: number,
  viewport: Viewport,
  insets: Insets,
): { targetY: number; radius: number } {
  return {
    targetY: apexY * 0.45,
    radius: fitDistance(95, apexY / 2, fov, viewport, insets, 1.12) + 70,
  };
}

/** The equivalent of `to` that is nearest to `from`, so turns take the short way. */
export function nearestAngle(from: number, to: number): number {
  const turn = Math.PI * 2;
  return from + ((((to - from + Math.PI) % turn) + turn) % turn) - Math.PI;
}
