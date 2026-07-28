# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
pnpm dev          # start Vite dev server at http://localhost:5173
pnpm build        # tsc -b && vite build
pnpm preview      # serve the built dist/
pnpm vitest run   # run all tests once
pnpm vitest       # watch mode
pnpm lint         # oxlint (not ESLint)
```

Run a single test file:
```bash
pnpm vitest run src/utils/storage.test.ts
```

## Architecture

**Stack:** React 18 + TypeScript, Vite 8, Tailwind CSS v3, Fabric.js v6, Zustand 4, React Router v6.

**4 routes:**
- `/` — `LandingPage` (loading screen + hero)
- `/create` — `CreatePage` (FitSelector → Editor two-stage flow)
- `/gallery` — `GalleryPage` (grid of saved designs, Most Recent/Most Popular sort)
- `/finish` — `FinishPage` (preview + share after saving)

**State:** Single Zustand store (`src/store/useAppStore.ts`) holds fit, gender, active tool, canvas undo/redo history (max 30), and saved designs. Designs persist to `localStorage` under key `lacoste_designs`.

**Shirt asset:** The shirt is a photoreal PNG (`public/shirt/polo-white.png`) — a background-removed capture of Lacoste's official 3D-rendered white polo. `ShirtSVG` (`src/assets/ShirtSVG.tsx`, name kept for historical reasons) renders an `<img>` of it, tinted to any color by `tintedPolo(color)` in `src/utils/shirt.ts` (canvas `multiply` blend + `destination-in` to preserve the silhouette alpha; white returns the raw PNG path). The polo's intrinsic aspect is `835 / 905` (`POLO_ASPECT`).

**Canvas layer:** The Editor renders the polo `<img>` behind a transparent Fabric.js canvas. **Both the shirt `<img>` and the `<canvas>` must be `absolute inset-0` inside the `aspect-[835/905]` container** so they overlap exactly — an in-flow `<img>` desyncs the canvas from the shirt and drawings land off-target. The canvas `backgroundColor` must remain `undefined` — setting it breaks the shirt-through effect. Tool modes are applied in a `useEffect` on `activeTool`:

| Tool | Fabric mode |
|------|------------|
| `move` | `selection = true` |
| `erase` | `selection = false`, click-to-remove via `mouse:down` |
| `draw` | `PencilBrush`, user color + size |
| `marker` | `PencilBrush`, user color + size×3 |
| `texture` | `PencilBrush`, `rgba(0,0,0,0.15)` width 20 |
| `eraser` | `PencilBrush`, `#FFFFFF` width size×4 |
| `sticker` | opens `StickerPicker`, places `FabricImage` |
| `figure` | opens `ShapePicker`, places shape objects |

**Undo/redo:** `useUndoRedo` hook (`src/hooks/useUndoRedo.ts`) listens to `object:added/modified/removed` and calls `pushHistory` with serialized canvas JSON. A `skipNextSnapshot` ref is set to `true` before `loadFromJSON` during restore to prevent the added-object event from creating a new snapshot.

**Saving a design:** `Editor.handleFinish` composites the polo PNG (`POLO_WHITE_SRC`) over the canvas PNG via `compositeShirtImage` (`src/utils/canvas.ts`) — it draws the shirt onto an offscreen canvas first, then the canvas export on top, returning a single PNG data URL. The container/canvas share the polo's aspect ratio so the composite isn't distorted.

**Gallery seeding:** `seedDesignsIfEmpty` in `src/utils/storage.ts` seeds 6 designs whose `dataURL` points at pre-rendered tinted polos in `public/shirt/seeds/seed-{0..5}.png` (generated offline from `polo-white.png`). Seeding stays synchronous so unit tests don't need canvas/`Image`.

## Key Constraints

- **Fabric.js v6 API** — `fabric.PencilBrush`, `fabric.Canvas`, `FabricImage.fromURL`. Do not use v5 patterns (`fabric.fabric`, `fabric.Image.fromURL`).
- **localStorage key** — `lacoste_designs`. Do not change without migrating existing data.
- **Canvas transparency** — `backgroundColor: undefined`, `canvas.backgroundImage = undefined`. Required so the shirt PNG shows through.
- **Shirt/canvas overlap** — in the Editor, both the polo `<img>` and the Fabric `<canvas>` are `absolute inset-0` in the `aspect-[835/905]` container. Don't make the `<img>` in-flow; it offsets the canvas and drawings miss the shirt.
- **Crocodile logo** — `src/assets/CrocLogo.tsx` is the official Lacoste single-path SVG (viewBox `0 0 66 39`, `fill=currentColor`) extracted from the live site. It's also embroidered into the polo PNG.
- **Test environment** — Node 26 native `localStorage` shadows jsdom's. `src/test-setup.ts` rebinds `localStorage` from `globalThis.jsdom.window`. Do not remove this.
- **Build approvals** — `.npmrc` has `approve-builds=canvas,esbuild`. Required for pnpm v11.
- **Tailwind custom tokens** — `lacoste` (`#16A629`), `lacoste-dark` (`#002D18`), font `figtree`.
