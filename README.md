# Project Eiffel

**Explore it at [projecteiffel.org](https://projecteiffel.org).**

Created by Luis Gutierrez ([@foundryLG](https://x.com/foundryLG)). **[Follow me on X](https://x.com/foundryLG)** to see where the project goes next.

A community project for learning how the Eiffel Tower was engineered.

> Project Eiffel is unofficial. It is not affiliated with or endorsed by the Société d’Exploitation de la Tour Eiffel (SETE), which operates the tower.

A static, client-side Three.js exhibit of a **schematic** Eiffel Tower, split into ten sections. Visitors orbit the tower, pick a section on the model or in the list, and read its entry.

Each section has a written entry and plates from Eiffel's 1900 book. Every statement carries a citation; the evidence and open questions are in [docs/sources.md](docs/sources.md). The model is original geometry written for this repo. It is not a measured model and it does not use a third-party 3D asset.

## Join in

### Vous parlez français ? Help check the French

The entries are English summaries of Eiffel's French, and no French reader has reviewed them yet. If you read French, please compare them with the book:

1. Pick a section on the site, or in [`src/data/entries.ts`](src/data/entries.ts).
2. Open the cited plate or page in the [ETH-Bibliothek scan](https://doi.org/10.3931/e-rara-28271).
3. [File a French check](https://github.com/FoundryLG/eiffel-tower-blueprint/issues/new?template=french-check.yml) with the section, the sentence, the page, and what you would change. Confirmations that a section reads correctly are just as useful.

Vous pouvez écrire en français. Merci !

### Other ways to help

Correct a fact, add a plate, improve the model or test the site on a phone. Every historical statement needs a source that you opened: see [Adding a sourced fact](#adding-a-sourced-fact). Start with the [contributing guide](CONTRIBUTING.md).

## Run

Needs Node 22.18 or newer (the scripts run TypeScript directly).

```bash
npm install
npm run dev
```

Open [http://127.0.0.1:43123](http://127.0.0.1:43123). The dev and preview servers listen on this machine only; to try the site from a phone on your network, run `npm run dev -- --host`.

Drag to orbit, scroll or pinch to zoom, click a section or use the list. Escape closes the panel. A hash such as `#section=platform-1` opens that section.

## Check and build

```bash
npm run build     # typecheck, smoke check, tests, then a static site in dist/
npm run preview   # serve dist/ on port 43123
```

- `npm run smoke` validates the section data, confirms every drawing file exists, and raycasts the tower from several angles to confirm every section can be clicked. No browser needed.
- `npm test` covers data validation, the click gesture, camera framing, drawing zoom, source numbering, and the drawing-row arrows.

Bad data fails the build. GitHub Actions runs `npm run build` on pull requests and on `main`.

## Deploy

[`deploy.yml`](.github/workflows/deploy.yml) publishes the site to GitHub Pages, at [projecteiffel.org](https://projecteiffel.org), on every push to `main`. It runs only while the repository is public. To turn it on:

1. In the repository on GitHub, open **Settings → Pages** and set **Source** to **GitHub Actions**.
2. Push to `main`, or run the workflow from the **Actions** tab.

For another static host, upload the contents of `dist/`. The site has no server, no database, and no accounts. If it is served from a subpath, build with that path, for example `BASE_PATH=/eiffel npm run build`.

## Layout

```
index.html                Page shell, intro and about dialogs
src/main.ts               Wires the list, panel, dialogs, and 3D view
src/types.ts              FactField, DrawingRecord, SectionRecord
src/data/sections.ts      Section list, groups, drawings, validation
src/data/entries.ts       Written entries. Edit this to add or correct facts.
src/data/citations.ts     Citation helpers for the two volumes
src/data/drawings.ts      Atlas plates and their source details
src/scene/profile.ts      Schematic size settings. Not historical dimensions.
src/scene/parts/          Legs, arches, platforms, shaft, summit
src/scene/createTower.ts  Assembles the ten sections
src/scene/geometry.ts     Beams, hulls, and merging
src/scene/view.ts         3D entry point, loaded after the interface
src/scene/createScene.ts  Renderer, lights, floor, orbit controls
src/scene/cameraRig.ts    Camera moves (math in framing.ts)
src/scene/interaction.ts  Hover and click (gesture rules in clickGesture.ts)
src/ui/                   Panel, section list, dialogs, drawing viewer
scripts/smoke.ts          Data and model checks
tests/                    node:test unit tests
public/drawings/          Web-sized scans and thumbnails
public/licenses/          License texts shipped with the site
```

Section ids: `pier-north`, `pier-east`, `pier-south`, `pier-west`, `arches`, `platform-1`, `shaft-mid`, `platform-2`, `shaft-upper`, `summit`. Keep them stable, because they appear in shared links.

`validateSections` throws if a mesh id and a data record drift apart, if a `todo` field has text, if a `sourced` field has no `http(s)` citation, or if a drawing record is incomplete, lists a sheet twice or gives one id two different records, or points outside `drawings/`. A sheet that covers several sections uses the same record in each.

## Adding a sourced fact

Add a fact only when the source is open in front of you. In `src/data/entries.ts`, use a helper from `citations.ts`:

```ts
plateFact("What the sheet shows, in your own words.", "XV"),
textFact("What the passage says, in your own words.", "p. 80"),
photoFact("What the photograph records.", "Its printed caption"),
```

For another source, write a full `FactField` with `status: "sourced"`, a `value`, and a `source` with `title`, `url`, and `accessed`. Anything unsourced stays `{ status: "todo", value: "" }`. Do not invent figures, dates, or descriptions.

## Adding a drawing

1. Save a web-sized image and a thumbnail (about 480 px wide) under `public/drawings/`.
2. In `src/data/drawings.ts`, add a record (see `DrawingRecord` in `src/types.ts`) with a unique id, title, date, image and thumbnail paths, archive name, source URL, license, caption, and credit line. Then list it in that section's `drawings` in `src/data/sections.ts`.
3. Run `npm run build`. The panel shows a thumbnail that opens in the zoomable viewer.
4. If no verified public-domain or openly licensed sheet exists for a section, leave `drawings` empty.

Use scans you can point at — for example plates from Gustave Eiffel's *La tour de trois cents mètres* (Paris: Lemercier, 1900) on [Gallica](https://gallica.bnf.fr/ark:/12148/bpt6k6542854f) or files on Wikimedia Commons whose license you have checked. Check each item's reuse terms and record them in the data file. Do not draw stand-in blueprints.

## Credits

- Tower model: original schematic geometry in this repository. Proportions in `src/scene/profile.ts` are layout settings, not survey data.
- [three.js](https://github.com/mrdoob/three.js) (MIT), including `OrbitControls` and `BufferGeometryUtils`.
- [Cormorant Garamond](https://github.com/CatharsisFonts/Cormorant) (SIL OFL 1.1), self-hosted through `@fontsource`.
- Drawings: Eiffel, Gustave: Gustave Eiffel. *La tour de trois cents mètres*. Paris: Société des imprimeries Lemercier, 1900. ETH-Bibliothek Zürich, Rar 9704, <https://doi.org/10.3931/e-rara-28271>, Public Domain Mark. Plates I, II, III, VI, XI, XIII, XV, XVIII, XIX, XX, XXIII ter, and XXIV, cropped and resized. ETH asks to be told where its material is used.

## License

© 2026 Luis Gutierrez.

- Code: [Apache License 2.0](LICENSE).
- Written text (entries, captions, notes and documentation): [Creative Commons Attribution 4.0](LICENSE-CONTENT).
- The drawings, three.js and the font keep their own terms.

[NOTICE](NOTICE) explains what each license covers and how to credit the project.

## Next steps

1. Have someone who reads French review the summaries.
2. Add more plates where they help, such as VII and VIII (general framework), and the construction photographs.
3. Tell ETH-Bibliothek that its scans are used at projecteiffel.org.
4. Try the site on real touch devices.
