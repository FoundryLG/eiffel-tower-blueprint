# Eiffel Tower sections

A static, client-side Three.js exhibit of a **schematic** Eiffel Tower, split into ten sections. Visitors orbit the tower, pick a section on the model or in the list, and read its entry.

Each section links plates from Eiffel's 1900 atlas. Written facts are intentionally empty: every historical field is marked `todo` until someone attaches a real citation. The model is original geometry written for this repo. It is not a measured model and it does not use a third-party 3D asset.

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
- `npm test` covers data validation, the click gesture, camera framing, and drawing zoom.

Bad data fails the build. GitHub Actions runs `npm run build` on pull requests and on `main`.

## Deploy

Upload the contents of `dist/` to any static file host. The site has no server, no database, and no accounts. No host is set up yet.

If the site is served from a subpath, set `base` in `vite.config.ts` (for example `base: "/eiffel/"`) and build again.

## Layout

```
index.html                Page shell, intro and about dialogs
src/main.ts               Wires the list, panel, dialogs, and 3D view
src/types.ts              FactField, DrawingRecord, SectionRecord
src/data/sections.ts      Section list, groups, facts, validation. Edit this to add sources.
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
public/licenses/          Third-party license texts
```

Section ids: `pier-north`, `pier-east`, `pier-south`, `pier-west`, `arches`, `platform-1`, `shaft-mid`, `platform-2`, `shaft-upper`, `summit`. Keep them stable, because they appear in shared links.

`validateSections` throws if a mesh id and a data record drift apart, if a `todo` field has text, if a `sourced` field has no `http(s)` citation, or if a drawing record is incomplete, lists a sheet twice or gives one id two different records, or points outside `drawings/`. A sheet that covers several sections uses the same record in each.

## Adding a sourced fact

Add a fact only when the source is open in front of you. Pass it as part of the last argument of that section's `section()` call:

```ts
section("summit", "Summit", "Top decks, cabin, cupola, and antenna above the upper shaft.", {
  heightRange: {
    status: "sourced",
    value: "Wording taken from that source.",
    source: {
      title: "Document title",
      url: "https://example.test/the-page-you-opened",
      accessed: "YYYY-MM-DD",
    },
  },
}),
```

Do not invent figures, dates, or descriptions to make the panel look finished. Extra notes go in `facts` as more `FactField`s. Leave `facts` empty if you have none.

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
- Drawings: Eiffel, Gustave: Gustave Eiffel. *La tour de trois cents mètres*. Paris: Société des imprimeries Lemercier, 1900. ETH-Bibliothek Zürich, Rar 9704, <https://doi.org/10.3931/e-rara-28271>, Public Domain Mark. Plates I, III, VI, XI, XIII, XV, XVIII, XIX, XX, and XXIII ter, cropped and resized. ETH asks to be told where its material is used.
- This repository has no license of its own yet.

## Next steps

1. Source each fact from a page you opened, then flip the field to `sourced` with a citation. Likely starting points: the official tower key figures, and Eiffel's 1900 text and atlas. Do not copy numbers out of `profile.ts`.
2. Add more plates where they help, such as VII and VIII (general framework).
3. Choose a host and a license.
4. Try the site on real touch devices.
