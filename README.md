# Eiffel Tower sections

A static, client-side Three.js view of a **schematic** Eiffel Tower, split into ten clickable sections. Orbit, hover, and click work. The side panel reads `src/data/sections.ts`.

Facts and original drawings are intentionally empty. Every historical field is marked `TODO` until someone attaches a real citation. The mesh is original geometry written for this repo. It is not a measured model and it does not use a third-party 3D asset.

## Run

```bash
npm install
npm run dev
```

Open [http://127.0.0.1:43123](http://127.0.0.1:43123).

`npm run smoke` builds the tower in Node and checks that every section can be raycast. It does not need a browser.

Drag to orbit, scroll or pinch to zoom, click a section or use the list. Escape closes the panel. A hash such as `#section=platform-1` opens that section.

## Build

```bash
npm run build
npm run preview
```

`npm run build` typechecks with `tsc`, then writes a static site to `dist/`. `npm run preview` serves that folder on port 43123.

## Deploy

Upload the contents of `dist/` to any static file host. The site has no server, no database, and no accounts.

If the site is served from a subpath, set `base` in `vite.config.ts` (for example `base: "/eiffel/"`) and build again. Drawing images use `import.meta.env.BASE_URL`, so they follow that setting.

## Layout

```
index.html              Page shell: canvas, section list, panel
src/main.ts             Wires the scene, picking, list, and panel
src/types.ts            FactField, DrawingRecord, SectionRecord
src/data/sections.ts    Section list and TODO facts. Edit this to add sources.
src/scene/profile.ts    Schematic size knobs. Not historical dimensions.
src/scene/geometry.ts   Beams and invisible click quads
src/scene/createTower.ts  Ten section meshes
src/scene/createScene.ts  Renderer, camera, lights, orbit controls
src/scene/interaction.ts  Hover and click picking
src/ui/panel.ts         Side panel. Renders whatever the data file contains.
src/ui/sectionList.ts   Section buttons
public/drawings/        Put verified scans here. Empty for now.
```

Section ids, in order: `pier-north`, `pier-east`, `pier-south`, `pier-west`, `arches`, `platform-1`, `shaft-mid`, `platform-2`, `shaft-upper`, `summit`.

`validateSections` runs at startup. It throws if a mesh id and a data record drift apart, if a `todo` field has text, or if a `sourced` field has no citation.

## Adding a sourced fact

Replace a `todoFact()` only when the source is open in front of you:

```ts
heightRange: {
  status: "sourced",
  value: "Wording taken from that source.",
  source: {
    title: "Document title",
    url: "https://example.test/the-page-you-opened",
    accessed: "YYYY-MM-DD",
  },
},
```

Do not invent figures, dates, or descriptions to make the panel look finished. Extra notes go in `facts` as more `FactField`s. Leave `facts` empty if you have none.

## Adding a drawing

1. Save the scan as a file under `public/drawings/`.
2. Append a `DrawingRecord` (see `src/types.ts`) with title, date, image path, archive name, source URL, license, and caption.
3. If no verified public-domain or openly licensed sheet exists for that section, leave `drawings` as `[]`. The panel already says that none is attached.

Use scans you can point at — for example plates from Gustave Eiffel's *La tour de trois cents mètres* (Paris: Lemercier, 1900) on [Gallica](https://gallica.bnf.fr/ark:/12148/bpt6k6542854f) or files on Wikimedia Commons whose license you have checked. Record that license in the data file. Do not draw stand-in blueprints.

## Credits

- Tower mesh: original schematic geometry in this repository. No third-party model, so there is no model license to attribute. Proportions in `src/scene/profile.ts` are layout knobs, not survey data.
- [three.js](https://github.com/mrdoob/three.js) (MIT), including `OrbitControls`.
- No drawings are shipped yet.

## Next steps

1. Replace the schematic lattice with a cleaner procedural model, still original geometry or a model whose license allows web use. Record that license in this file if you bring one in.
2. Source each fact from a page you opened, then flip the field to `sourced` with a citation. Likely starting points: the official tower key figures, and Eiffel's 1900 text and atlas. Do not copy unsourced numbers out of `profile.ts`.
3. For each section, attach a verified plate or leave the drawing list empty and keep the panel's gap message.
4. Add an intro overlay, tighten the mobile layout, and take screenshots of the tower and an open panel.
