/**
 * Written entries, summarised in English from Eiffel's French. Heights are above
 * the ground at the centre of the tower, as built for 1889.
 *
 * Add nothing here without a source that was actually opened.
 */
import type { SectionRecord } from "../types.ts";
import { photoFact, plateFact, textFact } from "./citations.ts";

export type Entry = Pick<
  SectionRecord,
  "heightRange" | "materials" | "constructionDates" | "description" | "facts"
>;

const iron = textFact(
  "Iron. Eiffel used it almost exclusively in preference to steel, which he judged less rigid.",
  "p. 13",
);

const ironSupply = textFact(
  "The iron was ordered from Dupont et Fould at Pompey (Meurthe-et-Moselle) and worked at the Levallois-Perret workshops.",
  "pp. 100–101",
);

interface Pier {
  /** Pier number used in Eiffel's plates. */
  number: 1 | 2 | 3 | 4;
  foundationDates: string;
  foundationPages: string;
  lift: string;
  extra: SectionRecord["facts"];
}

function pier({ number, foundationDates, foundationPages, lift, extra }: Pier): Entry {
  return {
    heightRange: plateFact(
      "From its bearings, 2.50 m above the ground at the centre of the tower, to the first floor at 57.63 m.",
      "I",
    ),
    materials: iron,
    constructionDates: textFact(
      `${foundationDates} Erection of the ironwork began on 1 July 1887, and the first platform joining the piers was completed on 1 April 1888.`,
      `${foundationPages}, 102 and 112`,
    ),
    description: plateFact(
      "Each lowest length of iron was bolted down to its bearing. Sheerlegs and derrick poles raised the first parts, then a crane in each pier climbed the beam of the future lift, building the pier out as a cantilever to a height of 27 m. Timber towers on piles, raised meanwhile, then supported the three inner chords through sand-filled boxes.",
      "XXIV",
    ),
    facts: [
      plateFact(
        `This is pier ${number} in Eiffel’s numbering. It was laid out for the ${lift} lift.`,
        "III",
      ),
      textFact(
        "Each pier is built of four chords. Below the first-floor girders each face of a pier is a constant 15 m wide.",
        "p. 12",
      ),
      plateFact("The centres of the four piers form a square 101.40 m on a side.", "III"),
      ...extra,
      textFact(
        "The foundations used concrete made with Boulogne cement, rubble stone from the Souppes quarries in hydraulic mortar, and cut stone from Château-Landon at the top.",
        "pp. 87–92",
      ),
      plateFact(
        "Each chord rests on a two-part bearing: a lower piece of cast iron with walls 100 mm thick, and an upper piece of cast steel.",
        "VI",
      ),
      plateFact(
        "The bolts holding the first lengths to their bearings are 0.10 m across and 8.19 m long, set into the masonry as it rose.",
        "XXIV",
      ),
      textFact("The text volume gives the length of these anchor bolts as 7.80 m.", "p. 87"),
      plateFact(
        "Jacks of 800,000 kg force and the sand boxes brought the tops of the piers to their exact height and spacing at the first floor.",
        "XXIV",
      ),
      ironSupply,
    ],
  };
}

const compressedAir = textFact(
  "Ground near the Seine was unsuited to ordinary foundations, so this pier’s were sunk using compressed-air caissons.",
  "pp. 85–93",
);

export const entries = {
  "pier-north": pier({
    number: 1,
    foundationDates:
      "Foundation caissons were sunk from 29 April 1887, the last was filled with concrete on 30 May, and the masonry was finished in late June 1887.",
    foundationPages: "p. 93",
    lift: "American Otis",
    extra: [compressedAir],
  }),
  "pier-east": pier({
    number: 2,
    foundationDates:
      "Excavation, the first work on the tower, began here on 26 January 1887. The masonry was built from 4 March to 10 April 1887.",
    foundationPages: "pp. 86–87",
    lift: "Combaluzier",
    extra: [
      textFact(
        "Page 13 of the text volume swaps two names, calling pier 2 West and pier 4 East. Plate III names pier 2 East, as this site does.",
        "p. 13",
      ),
    ],
  }),
  "pier-south": pier({
    number: 3,
    foundationDates:
      "Excavation ran from 29 January to 8 March 1887, and the foundations from 9 March to the end of April 1887.",
    foundationPages: "p. 88",
    lift: "American Otis",
    extra: [
      photoFact(
        "The masonry of this pier was photographed on 20 April 1887.",
        "Maçonneries de la pile N° 3 (20 avril 1887)",
      ),
    ],
  }),
  "pier-west": pier({
    number: 4,
    foundationDates:
      "Assembly of the foundation caissons began on 26 March 1887, and the foundation work was finished on 16 June 1887.",
    foundationPages: "pp. 90 and 93",
    lift: "Combaluzier",
    extra: [
      textFact(
        "Page 13 of the text volume swaps two names, calling pier 2 West and pier 4 East. Plates III and XXIV and page 202 name pier 4 West, as this site does.",
        "p. 13",
      ),
      compressedAir,
      photoFact(
        "This pier’s caissons were photographed being sunk on 13 April 1887.",
        "Fonçage des caissons de la pile N° 4 (13 avril 1887)",
      ),
      photoFact(
        "The start of this pier’s ironwork was photographed on 18 July 1887.",
        "Commencement du montage métallique de la pile N° 4 (18 juillet 1887)",
      ),
    ],
  }),

  arches: {
    heightRange: plateFact("The underside of each arch is 39.40 m above the ground at its crown.", "I"),
    materials: iron,
    constructionDates: textFact("Erected from 7 May to 31 August 1888.", "p. 112"),
    description: textFact(
      "There are two arches on each face. Each is formed of two curved box members 600 mm deep, with 2.72 m between them.",
      "p. 80",
    ),
    facts: [
      textFact(
        "The arches, 74 m in diameter, are purely decorative.",
        "p. 12",
      ),
      textFact(
        "The girders that carry the arches, below the first-floor girders, had their height set purely by appearance.",
        "p. 80",
      ),
    ],
  },

  "platform-1": {
    heightRange: plateFact("The floor is 57.63 m above the ground.", "I"),
    materials: iron,
    constructionDates: textFact(
      "The great girders were erected from 18 December 1887 to 1 March 1888, and the platform was completed on 1 April 1888.",
      "p. 112",
    ),
    description: plateFact(
      "Four large scaffolds were raised to carry the girders. The tops of the four piers were brought to their exact height and spacing with jacks and sand boxes, so that the girders could be joined to them precisely.",
      "XXIV",
    ),
    facts: [
      plateFact("The platform measures 70.695 m along each outer side, with 4,200 m² of surface.", "I"),
      textFact(
        "The text volume gives a smaller figure, 4,010 m² of flooring including the outer gallery.",
        "p. 12",
      ),
      textFact(
        "An outer covered gallery, carried on brackets, ran for 270 m around the tower. The floor also held four restaurants.",
        "p. 12",
      ),
      plateFact(
        "The plan shows a French restaurant, a Russian restaurant, an Anglo-American bar, and a theatre hall.",
        "XVIII",
      ),
      ironSupply,
    ],
  },

  "shaft-mid": {
    heightRange: plateFact("From the first floor at 57.63 m to the second floor at 115.73 m.", "I"),
    materials: iron,
    constructionDates: textFact(
      "Erection above the first floor began on 1 April 1888, and the second floor was finished on 14 August 1888.",
      "p. 112",
    ),
    description: plateFact(
      "A steam hoist on the first floor lifted parts to the platform, where the climbing cranes picked them up and continued the four piers to the second floor as they had below.",
      "XXIV",
    ),
    facts: [
      photoFact(
        "The piers rising above the first floor were photographed on 15 May 1888.",
        "Montage des piliers au-dessus du 1er étage (15 mai 1888)",
      ),
      textFact(
        "Each climbing crane could lift 3,000 kg, with a reach from 5.50 m to 12 m.",
        "p. 105",
      ),
      textFact(
        "The face width of each pier narrows from 15 m to 10.41 m at the second floor.",
        "p. 12",
      ),
    ],
  },

  "platform-2": {
    heightRange: plateFact("The floor is 115.73 m above the ground.", "I"),
    materials: iron,
    constructionDates: textFact(
      "The second floor was finished on 14 August 1888, after four and a half months’ work above the first floor.",
      "p. 112",
    ),
    description: plateFact(
      "Once the floor was in place, a second steam hoist was installed on it to take up the parts delivered to the first floor.",
      "XXIV",
    ),
    facts: [
      plateFact("The platform measures 37.63 m along each outer side, with 1,400 m² of surface.", "I"),
      textFact(
        "The text volume gives 1,300 m² of flooring and a gallery 136 m long. A bakery and a printing works of the newspaper Le Figaro were on this floor.",
        "p. 12",
      ),
      photoFact(
        "Work on this platform was photographed on 21 August 1888.",
        "Montage de la deuxième plateforme (21 août 1888)",
      ),
    ],
  },

  "shaft-upper": {
    heightRange: plateFact("From the second floor at 115.73 m to the third floor at 276.13 m.", "I"),
    materials: iron,
    constructionDates: textFact(
      "Begun on 14 August 1888. The intermediate platform was finished on 30 November 1888, and the third floor on 24 February 1889.",
      "p. 112",
    ),
    description: plateFact(
      "Two cranes replaced the four used below. They climbed back to back on a track of stacked frames fixed to the central guide post of the Édoux lift, moving the frames upward themselves. A third steam hoist worked from the intermediate floor.",
      "XXIV",
    ),
    facts: [
      textFact(
        "Above the second floor the outer faces of the piers meet in pairs and the inner faces disappear, forming a single tapering square shaft.",
        "p. 12",
      ),
      textFact("Its faces narrow from 31.70 m at the second floor to 10 m at the third.", "p. 12"),
      plateFact("An intermediate platform sits 195.93 m above the ground.", "I"),
      photoFact(
        "Work on the upper part was photographed on 26 December 1888.",
        "Montage de la partie supérieure (26 décembre 1888)",
      ),
    ],
  },

  summit: {
    heightRange: plateFact(
      "From the third floor at 276.13 m to the small platform on top of the lighthouse lantern at 300.515 m, with the flagstaff reaching 11.76 m higher.",
      "I",
    ),
    materials: iron,
    constructionDates: textFact(
      "The third floor was finished on 24 February 1889, the top was reached on 31 March, and erection ended on 15 April 1889.",
      "p. 112",
    ),
    description: plateFact(
      "Above the third floor, the work was finished with ordinary sheerlegs.",
      "XXIV",
    ),
    facts: [
      plateFact("The third floor measures 18.65 m along each outer side, with 350 m² of surface.", "I"),
      textFact(
        "The text volume gives a smaller figure for this floor, 270 m² including the outer brackets.",
        "p. 12",
      ),
      textFact("Eiffel reserved the terrace above the covered third floor for his own use.", "pp. 12 and 78"),
      textFact(
        "The lighthouse lantern is a ten-sided prism 3.98 m high, topped by a cupola that carries the uppermost platform.",
        "p. 79",
      ),
      textFact("The lightning conductor is 10.79 m long.", "p. 80"),
      photoFact(
        "Erection of the campanile was photographed on 15 March 1889.",
        "Montage du Campanile (15 mars 1889)",
      ),
    ],
  },
} satisfies Record<string, Entry>;
