import type { DrawingRecord } from "../types.ts";

/**
 * Plates from the atlas volume of Eiffel's 1900 book, taken from the ETH-Bibliothek
 * Zürich scan. Titles and plate numbers are transcribed from the sheets. Each
 * caption says only what the sheet itself shows.
 */

const ETH_CREDIT =
  "Eiffel, Gustave: Gustave Eiffel. La tour de trois cents mètres. Paris : Société des imprimeries Lemercier, MDCCCC [1900]. ETH-Bibliothek Zürich, Rar 9704, https://doi.org/10.3931/e-rara-28271 / Public Domain Mark";

/** `file` is the plate number used in the image file names, such as "01" or "23ter". */
function plate(file: string, numeral: string, title: string, caption: string): DrawingRecord {
  return {
    id: `eiffel-1900-pl-${file}`,
    title: `Plate ${numeral}. ${title}`,
    date: "1900",
    image: `drawings/eiffel-1900-pl-${file}.webp`,
    thumbnail: `drawings/eiffel-1900-pl-${file}-thumb.webp`,
    sourceArchive: "ETH-Bibliothek Zürich, Rar 9704 (e-rara)",
    sourceUrl: "https://doi.org/10.3931/e-rara-28271",
    license: "Public Domain Mark",
    caption,
    credit: ETH_CREDIT,
  };
}

export const plates = {
  excavation: plate(
    "02",
    "II",
    "Nature du sol. Déblais à l’air libre. Déblais à l’air comprimé. Maçonnerie de béton",
    "The ground beneath the piers, excavation in open air and under compressed air, and the concrete work.",
  ),
  erection: plate(
    "24",
    "XXIV",
    "Diagramme du montage. Grue",
    "How the tower was erected, stage by stage, with the climbing cranes.",
  ),
  elevation: plate(
    "01",
    "I",
    "Élévation. Diagrammes. Emplacement à l’exposition",
    "Elevation of the whole tower, diagrams of its framework, and its site at the 1889 Exposition.",
  ),
  foundations: plate(
    "03",
    "III",
    "Plan général des fouilles. Maçonneries de fondations",
    "General plan of the excavations and a masonry foundation plan for each of the four piers.",
  ),
  bearings: plate(
    "06",
    "VI",
    "Appuis des piles métalliques sur les maçonneries. Vérin hydraulique. Pompe",
    "How the iron piers bear on the masonry, with the hydraulic jack and its pump.",
  ),
  arches: plate(
    "11",
    "XI",
    "Ensembles et détails des arcs décoratifs, poutres des arcs et poutres du 1er étage",
    "The decorative arches, the arch girders, and the girders of the first floor.",
  ),
  gallery: plate(
    "13",
    "XIII",
    "Ossature de la galerie du premier étage",
    "Framework of the first-floor gallery.",
  ),
  upperPart: plate(
    "15",
    "XV",
    "Partie supérieure. Ensemble et détails",
    "General views and details of the topmost part, above the third floor.",
  ),
  firstFloorLayout: plate(
    "18",
    "XVIII",
    "Rez-de-chaussée et premier étage. Aménagements",
    "Layout of the ground floor at each pier and of the first floor.",
  ),
  floorElevations: plate(
    "19",
    "XIX",
    "Étages et partie supérieure. Élévations extérieures et aménagements",
    "Exterior elevations and layouts of the floors and the topmost part.",
  ),
  diagonalSection: plate(
    "20",
    "XX",
    "Ascenseurs. Réservoirs. Canalisation. Coupe verticale suivant la diagonale de la pile 1 (Nord) à la pile 3 (Sud)",
    "Lifts, tanks, and pipework, with a vertical section along the diagonal from pier 1 (north) to pier 3 (south).",
  ),
  edouxLift: plate(
    "23ter",
    "XXIII ter",
    "Ascenseur Édoux du deuxième au troisième étage. Deuxième étage et étage intermédiaire, ensembles, détails",
    "The Édoux lift from the second to the third floor, with the second floor and the intermediate floor.",
  ),
};

/** Drawings of the tower as a whole, opened from the page header. */
export const overviewDrawings: readonly DrawingRecord[] = [plates.elevation];
