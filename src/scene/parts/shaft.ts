import { addLatticeBay, frustum, squareRing } from "../geometry.ts";
import type { Parts } from "../geometry.ts";
import { halfWidth, profile } from "../profile.ts";

/** The single tapering shaft. Bays get shorter as the tower narrows. */
export function addShaft(parts: Parts, y0: number, y1: number, bays: number): void {
  const heightAt = (t: number): number => y0 + (y1 - y0) * (1.35 * t - 0.35 * t * t);
  for (let bay = 0; bay < bays; bay += 1) {
    const low = heightAt(bay / bays);
    const high = heightAt((bay + 1) / bays);
    addLatticeBay(
      parts,
      squareRing(halfWidth(low), low),
      squareRing(halfWidth(high), high),
      { chord: profile.chord, ring: profile.ring * 0.8, brace: profile.brace * 0.85 },
    );
    parts.pick.push(
      frustum(squareRing(halfWidth(low) + 1, low), squareRing(halfWidth(high) + 1, high)),
    );
  }
}
