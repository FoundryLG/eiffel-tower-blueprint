import { CylinderGeometry, SphereGeometry } from "three";
import { addLatticeBay, box, squareRing } from "../geometry.ts";
import type { Parts } from "../geometry.ts";
import { profile } from "../profile.ts";
import { addPlatform, addRailing } from "./platforms.ts";

/** Top deck, cabin, upper gallery, cupola, and antenna. */
export function addSummit(parts: Parts): void {
  const { thirdY, apexY, slab } = profile;
  const deckTop = thirdY + slab / 2;
  addPlatform(parts, thirdY, 9, 0);

  parts.visible.push(box(10, 7, 10, 0, deckTop + 3.5, 0));
  const galleryY = deckTop + 7.5;
  parts.visible.push(box(13, 1, 13, 0, galleryY, 0));
  addRailing(parts, 6.3, galleryY + 0.5, 2.4);

  const drumBase = galleryY + 0.5;
  parts.visible.push(new CylinderGeometry(3.2, 3.6, 6, 12).translate(0, drumBase + 3, 0));
  parts.visible.push(
    new SphereGeometry(3.2, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2).translate(0, drumBase + 6, 0),
  );

  const mastBase = drumBase + 8.8;
  const mastTop = apexY - 14;
  addLatticeBay(parts, squareRing(1.5, mastBase), squareRing(0.8, mastTop), {
    chord: 0.45,
    ring: 0.3,
    brace: 0.25,
  });
  parts.visible.push(new CylinderGeometry(0.25, 0.7, apexY - mastTop, 8).translate(0, (apexY + mastTop) / 2, 0));

  parts.pick.push(new CylinderGeometry(9, 9, 20, 12).translate(0, thirdY + 10, 0));
  parts.pick.push(new CylinderGeometry(3.5, 3.5, apexY - thirdY - 18, 8).translate(0, (apexY + thirdY + 18) / 2, 0));
}
