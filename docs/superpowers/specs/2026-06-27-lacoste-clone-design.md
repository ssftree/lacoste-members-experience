# Lacoste Members Experience Clone — Design Spec

**Date:** 2026-06-27  
**Goal:** Fully interactive clone of https://membersexperience-create.lacoste.com/

---

## Overview

A React SPA that replicates the Lacoste Members Experience co-creation tool: a landing page, a shirt customizer with canvas-based drawing tools, and a gallery of saved designs.

---

## Stack

| Layer | Choice |
|-------|--------|
| Framework | React 18 + TypeScript |
| Build | Vite |
| Styling | Tailwind CSS v3 |
| Routing | React Router v6 |
| Canvas | Fabric.js v6 |
| State | Zustand |
| Persistence | localStorage |
| Font | Figtree (Google Fonts) |

---

## Routes

| Path | Component | Description |
|------|-----------|-------------|
| `/` | `LandingPage` | Hero with animated floating shirt, CREATE / GALLERY CTAs |
| `/create` | `CreatePage` | Shows `FitSelector` first, then `Editor` |
| `/gallery` | `GalleryPage` | Grid of saved designs |
| `/finish` | `FinishPage` | Post-creation share/save confirmation |

---

## Pages

### LandingPage `/`

- Dark green (`#002D18`) loading screen with Lacoste crocodile logo (halftone dot animation) for ~2s, then fades to hero
- Hero: warm terracotta gradient background (`#C27B5A` → `#A0522D` direction), subtle dot-grid texture overlay
- Header: hamburger icon (left), Lacoste logo (center, links to lacoste.com), user profile icon (right)
- Headline: `LACOSTE MEMBERS` / `EXPERIENCE` in large bold white caps (Figtree ExtraBold)
- CTAs: `CREATE` / `GALLERY` in white caps, separated by `/`
- Featured polo shirt PNG floating right, with a user-created design composited on top (most popular from gallery, or placeholder)

### CreatePage `/create`

Two sequential sub-screens within the same route:

#### Sub-screen 1: FitSelector

- Background: light gray gradient
- Shirt model selector: horizontal strip of 5 thumbnails — Classic Fit, Loose Fit, Long Sleeves, Regular, Relax Fit
- Selected item highlighted with green (`#16A629`) underline
- Gender toggle: `MEN` / `WOMEN` (green underline on active)
- Full-width green `LET'S START` CTA button at bottom
- Clicking LET'S START advances to Editor sub-screen

#### Sub-screen 2: Editor

- Background: light gray radial gradient (same as original)
- Shirt PNG centered, filling most of viewport height
- Fabric.js canvas overlaid exactly on shirt print area (clipped to shirt shape via clipPath)
- **Top bar:**
  - `← BACK` (top left) — returns to FitSelector
  - Pill with Undo / Help (?) / Redo buttons (top center)
  - `FINISH` (top right, disabled until canvas has objects)
- **Bottom toolbar** (8 tools, active tool highlighted green):

  | # | Tool | Fabric mode |
  |---|------|-------------|
  | 1 | Move | Selection mode — drag, scale, rotate objects |
  | 2 | Object Erase | Click to delete selected object |
  | 3 | Brand Sticker | Opens sticker picker panel; SVG stickers placed as Fabric Image |
  | 4 | Figure | Opens shape picker (circle, triangle, croc); placed as Fabric Shape |
  | 5 | Draw (pen) | `canvas.isDrawingMode = true`, PencilBrush, color + size sub-panel |
  | 6 | Texture | Applies pattern fill to selected object |
  | 7 | Marker | `isDrawingMode = true`, thick SprayBrush or wide PencilBrush |
  | 8 | Eraser | EraserBrush mode |

- **Undo/Redo:** Array of serialized canvas JSON snapshots; max 30 states
- **FINISH:** `canvas.toDataURL()` → stored in Zustand + localStorage as new design entry → navigate to `/gallery`

### GalleryPage `/gallery`

- Header: same as landing (hamburger, logo, profile icon)
- Top row: `ALL+` filter (left), `Most Recent` / `Most Popular` sort toggle (right)
- 4-column CSS grid of design cards
- Each card:
  - Colored background (assigned from 8-color palette: pink, gray, lavender, white, peach, light blue, sage, yellow)
  - Composited shirt image (shirt PNG + canvas design overlay as data URL)
  - `{n} Likes` label bottom center (white, semi-transparent bg)
  - Click to open detail modal with Like button
- `CREATE YOURS +` sticky CTA bottom right → `/create`
- Data source: `savedDesigns[]` from localStorage, seeded with 6 placeholder entries on first load

### FinishPage `/finish`

- Shows the completed shirt design full-screen
- Share button (copies URL or triggers Web Share API)
- "Go to Gallery" and "Create Another" CTAs

---

## State (Zustand)

```ts
interface AppStore {
  // Create flow
  selectedFit: 'classic' | 'loose' | 'longSleeves' | 'regular' | 'relaxFit'
  selectedGender: 'men' | 'women'
  activeTool: ToolName
  canvasHistory: string[]   // JSON snapshots
  historyIndex: number

  // Gallery
  savedDesigns: Design[]    // synced to localStorage
  
  actions: { ... }
}

interface Design {
  id: string
  createdAt: number
  dataURL: string           // composited shirt image
  canvasJSON: string
  likes: number
  fit: string
  gender: string
  bgColor: string
}
```

---

## Assets Needed

- Lacoste crocodile SVG logo
- Shirt PNGs: 5 fits × 2 genders = 10 images (sourced from original site or replaced with close approximations)
- Brand sticker SVGs: ~10 Lacoste-style graphics
- Shape SVGs: circle, triangle, crocodile silhouette

---

## Colors

| Token | Value |
|-------|-------|
| Lacoste green | `#16A629` |
| Dark green (bg) | `#002D18` |
| White | `#FFFFFF` |
| Toolbar bg | `#FFFFFF` |
| Shirt bg gradient | `#C8C8C8` → `#E8E8E8` radial |

---

## What's Not in Scope

- Auth / login (profile icon links to original Lacoste auth; we stub it)
- Server-side persistence (localStorage only)
- Actual purchasing / checkout
- Real Lacoste brand assets (use SVG approximations)
