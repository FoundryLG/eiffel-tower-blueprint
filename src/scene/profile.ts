/**
 * Schematic proportions for the code-built model.
 *
 * These numbers are layout knobs chosen so the silhouette reads as a tower.
 * They are not historical dimensions and must not be copied into section facts.
 * Units are arbitrary model units.
 */

export const profile = {
  /** Outer half-width follows `waist + flare * e^(-y / falloff)`. */
  waist: 3,
  flare: 59,
  falloff: 86,
  firstY: 58,
  secondY: 116,
  thirdY: 276,
  apexY: 330,
  slab: 2.4,
  /** Width of one leg's square cross-section at three heights. */
  legGround: 17,
  legFirst: 10.5,
  legSecond: 8,
  pierBays: 6,
  midBays: 6,
  upperBays: 16,
  archSpringY: 6,
  archCrownY: 44,
  chord: 1.15,
  ring: 0.7,
  brace: 0.45,
} as const;

export function lerp(start: number, end: number, t: number): number {
  return start + (end - start) * t;
}

/** Half the side length of the tower's square outline at height `y`. */
export function halfWidth(y: number): number {
  return profile.waist + profile.flare * Math.exp(-Math.max(0, y) / profile.falloff);
}

/** Side length of one leg below the second platform. */
export function legWidth(y: number): number {
  const { firstY, secondY, legGround, legFirst, legSecond } = profile;
  if (y <= firstY) return lerp(legGround, legFirst, Math.max(0, y) / firstY);
  return lerp(legFirst, legSecond, Math.min(1, (y - firstY) / (secondY - firstY)));
}
