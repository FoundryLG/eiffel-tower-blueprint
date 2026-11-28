/**
 * Schematic proportions for the foundation mesh.
 *
 * These numbers are layout knobs so the silhouette reads as a tower.
 * They are not historical dimensions and must not be copied into section facts.
 * Keep the section ids stable when you replace this shape.
 */

export const profile = {
  groundRadius: 70,
  firstY: 58,
  firstRadius: 36,
  secondY: 116,
  secondRadius: 18,
  thirdY: 276,
  thirdRadius: 6.5,
  apexY: 330,
  pierHalfGround: 7.5,
  pierHalfTop: 3.2,
  /** How sharply the piers lean in. 1 is linear. Higher stays wider, then bends. */
  pierExponent: 1.7,
  shaftExponent: 1.25,
  pierBays: 3,
  midBays: 4,
  upperBays: 6,
  spireBays: 3,
  chord: 1.7,
  ring: 1.05,
  brace: 0.8,
  archTube: 2.1,
  /** Invisible thicker tube so the arches are easy to click. */
  archPick: 5,
  slab: 2.4,
  secondDeckLip: 3,
  thirdDeckLip: 2,
  spireCone: 18,
} as const;

export function lerp(start: number, end: number, t: number): number {
  return start + (end - start) * t;
}

export function mixRadius(t: number, start: number, end: number, exponent: number): number {
  const clamped = Math.min(1, Math.max(0, t));
  return lerp(start, end, Math.pow(clamped, exponent));
}
