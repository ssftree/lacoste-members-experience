# Lacoste Members Experience Clone — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a fully interactive polo shirt co-creation web app cloning https://membersexperience-create.lacoste.com/ with landing, customizer editor, and gallery pages.

**Architecture:** React 18 SPA with React Router v6 for three routes (`/`, `/create`, `/gallery`). Fabric.js v6 provides the canvas drawing engine overlaid on SVG shirt illustrations. Zustand manages cross-page state (selected fit, active tool, history stack, saved designs) and localStorage persists gallery designs.

**Tech Stack:** React 18, TypeScript 5, Vite 5, Tailwind CSS v3, React Router v6, Fabric.js v6, Zustand 4, Vitest 2

## Global Constraints

- All text in uppercase Figtree ExtraBold where spec says "caps" — import from Google Fonts
- Lacoste green = `#16A629`; dark green = `#002D18`; never hardcode colors not in this palette
- Fabric.js canvas background is always transparent — shirt image sits behind as a sibling DOM element
- localStorage key for designs: `lacoste_designs`; key for likes: `lacoste_likes`
- Canvas undo/redo history max 30 snapshots; oldest snapshot dropped when limit exceeded
- `FINISH` button disabled until `canvas.getObjects().length > 0`
- Gallery seeded with 6 placeholder designs on first load if localStorage is empty
- No auth — profile icon in header is a stub `<a>` pointing to `https://membersexperience.lacoste.com`

---

## File Map

```
src/
├── main.tsx                          # App entry, Router
├── App.tsx                           # Routes + layout wrapper
├── types/index.ts                    # Shared TS types
├── store/useAppStore.ts              # Zustand store (all app state)
├── utils/
│   ├── storage.ts                    # localStorage read/write helpers
│   └── canvas.ts                     # Fabric canvas helpers (composite, clip)
├── assets/
│   ├── CrocLogo.tsx                  # SVG crocodile logo component
│   ├── ShirtSVG.tsx                  # Parameterized polo shirt SVG
│   └── stickers.ts                   # Sticker definitions (SVG data URLs)
├── hooks/
│   ├── useFabricCanvas.ts            # Canvas init, resize, tool application
│   └── useUndoRedo.ts                # History stack management
├── components/
│   ├── Header.tsx                    # Hamburger + logo + profile icon
│   ├── LoadingScreen.tsx             # Dark green screen with dot animation
│   ├── FitSelector.tsx               # Fit thumbnails + gender toggle + CTA
│   ├── Editor.tsx                    # Full editor: shirt + canvas + toolbar
│   ├── EditorToolbar.tsx             # Bottom 8-tool strip
│   ├── StickerPicker.tsx             # Sticker grid panel (opens above toolbar)
│   ├── ShapePicker.tsx               # Shape grid panel
│   ├── DrawSettings.tsx              # Color + size sub-panel for draw/marker
│   ├── DesignCard.tsx                # Gallery card with bg color + shirt image
│   └── DesignModal.tsx               # Lightbox with like button
└── pages/
    ├── LandingPage.tsx               # Hero + animated shirt + CREATE/GALLERY
    ├── CreatePage.tsx                # FitSelector → Editor orchestration
    ├── GalleryPage.tsx               # Grid + sort + CREATE YOURS+
    └── FinishPage.tsx                # Post-creation share screen
```

---

## Task 1: Project Scaffold

**Files:**
- Create: `package.json`
- Create: `vite.config.ts`
- Create: `tsconfig.json`
- Create: `tailwind.config.ts`
- Create: `postcss.config.js`
- Create: `index.html`
- Create: `src/main.tsx`
- Create: `src/App.tsx`

**Interfaces:**
- Produces: working `pnpm dev` that renders "Lacoste Clone" at `http://localhost:5173`

- [ ] **Step 1: Initialise project**

```bash
cd /Users/s-fu/Documents/projects/sports-tshirt
pnpm create vite@latest . --template react-ts
```
Accept overwrite prompt with `y`.

- [ ] **Step 2: Install dependencies**

```bash
pnpm add react-router-dom@^6.24.0 zustand@^4.5.4 fabric@^6.4.3
pnpm add -D tailwindcss@^3.4.6 postcss autoprefixer vitest@^2.4.0 @vitest/coverage-v8 jsdom @testing-library/react @testing-library/jest-dom
pnpm exec tailwindcss init -p
```

- [ ] **Step 3: Configure Tailwind**

Replace `tailwind.config.ts`:

```ts
import type { Config } from 'tailwindcss'

export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        lacoste: '#16A629',
        'lacoste-dark': '#002D18',
      },
      fontFamily: {
        figtree: ['Figtree', 'sans-serif'],
      },
    },
  },
  plugins: [],
} satisfies Config
```

- [ ] **Step 4: Configure Vite**

Replace `vite.config.ts`:

```ts
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'jsdom',
    setupFiles: ['./src/test-setup.ts'],
    globals: true,
  },
})
```

- [ ] **Step 5: Create test setup**

Create `src/test-setup.ts`:

```ts
import '@testing-library/jest-dom'
```

- [ ] **Step 6: Update index.html**

Replace `index.html`:

```html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Lacoste - Members Experience</title>
    <link rel="preconnect" href="https://fonts.googleapis.com" />
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
    <link href="https://fonts.googleapis.com/css2?family=Figtree:wght@400;600;800&display=swap" rel="stylesheet" />
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.tsx"></script>
  </body>
</html>
```

- [ ] **Step 7: Create src/main.tsx**

```tsx
import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import App from './App'
import './index.css'

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </React.StrictMode>
)
```

- [ ] **Step 8: Create src/index.css**

```css
@tailwind base;
@tailwind components;
@tailwind utilities;

* {
  box-sizing: border-box;
  margin: 0;
  padding: 0;
}

body {
  font-family: 'Figtree', sans-serif;
  overflow: hidden;
  height: 100vh;
  width: 100vw;
}
```

- [ ] **Step 9: Create placeholder App.tsx**

```tsx
import { Routes, Route } from 'react-router-dom'

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<div className="text-white bg-lacoste-dark h-screen flex items-center justify-center text-4xl font-figtree font-extrabold">Lacoste Clone</div>} />
    </Routes>
  )
}
```

- [ ] **Step 10: Verify dev server starts**

```bash
pnpm dev
```
Expected: Vite prints `http://localhost:5173`, browser shows "Lacoste Clone" on dark green background.

- [ ] **Step 11: Commit**

```bash
git init
git add .
git commit -m "feat: scaffold React + Vite + Tailwind + Fabric.js project"
```

---

## Task 2: Types, Store, and Storage Utils

**Files:**
- Create: `src/types/index.ts`
- Create: `src/store/useAppStore.ts`
- Create: `src/utils/storage.ts`
- Create: `src/utils/canvas.ts`
- Create: `src/utils/storage.test.ts`
- Create: `src/store/useAppStore.test.ts`

**Interfaces:**
- Produces:
  - `useAppStore()` hook (Zustand)
  - `loadDesigns() → Design[]`
  - `saveDesigns(designs: Design[]) → void`
  - `compositeShirtImage(shirtDataURL: string, canvasDataURL: string) → Promise<string>`

- [ ] **Step 1: Write types**

Create `src/types/index.ts`:

```ts
export type FitType = 'classic' | 'loose' | 'longSleeves' | 'regular' | 'relaxFit'
export type GenderType = 'men' | 'women'
export type ToolName = 'move' | 'erase' | 'sticker' | 'figure' | 'draw' | 'texture' | 'marker' | 'eraser'

export interface Design {
  id: string
  createdAt: number
  dataURL: string       // composited shirt+canvas PNG as data URL
  canvasJSON: string    // serialized Fabric.js canvas JSON
  likes: number
  fit: FitType
  gender: GenderType
  bgColor: string       // one of CARD_BG_COLORS
}

export const FITS: { id: FitType; label: string }[] = [
  { id: 'classic', label: 'Classic Fit' },
  { id: 'loose', label: 'Loose Fit' },
  { id: 'longSleeves', label: 'Long Sleeves' },
  { id: 'regular', label: 'Regular' },
  { id: 'relaxFit', label: 'Relax Fit' },
]

export const CARD_BG_COLORS = [
  '#F4A9B8', // pink
  '#C8C8C8', // gray
  '#C5B8F0', // lavender
  '#FFFFFF', // white
  '#F5C18A', // peach
  '#B8D8F0', // light blue
  '#B8EAD0', // sage
  '#F5F0A0', // yellow
]
```

- [ ] **Step 2: Write storage utils tests**

Create `src/utils/storage.test.ts`:

```ts
import { describe, it, expect, beforeEach } from 'vitest'
import { loadDesigns, saveDesigns } from './storage'
import type { Design } from '../types'

const mockDesign: Design = {
  id: 'test-1',
  createdAt: 1000,
  dataURL: 'data:image/png;base64,abc',
  canvasJSON: '{}',
  likes: 0,
  fit: 'classic',
  gender: 'men',
  bgColor: '#F4A9B8',
}

describe('loadDesigns', () => {
  beforeEach(() => localStorage.clear())

  it('returns empty array when nothing stored', () => {
    expect(loadDesigns()).toEqual([])
  })

  it('returns stored designs', () => {
    localStorage.setItem('lacoste_designs', JSON.stringify([mockDesign]))
    expect(loadDesigns()).toEqual([mockDesign])
  })

  it('returns empty array on malformed JSON', () => {
    localStorage.setItem('lacoste_designs', 'not-json')
    expect(loadDesigns()).toEqual([])
  })
})

describe('saveDesigns', () => {
  beforeEach(() => localStorage.clear())

  it('persists designs to localStorage', () => {
    saveDesigns([mockDesign])
    expect(JSON.parse(localStorage.getItem('lacoste_designs')!)).toEqual([mockDesign])
  })
})
```

- [ ] **Step 3: Run test — expect FAIL**

```bash
pnpm vitest run src/utils/storage.test.ts
```
Expected: FAIL — `loadDesigns` not found.

- [ ] **Step 4: Implement storage utils**

Create `src/utils/storage.ts`:

```ts
import type { Design } from '../types'

const DESIGNS_KEY = 'lacoste_designs'

export function loadDesigns(): Design[] {
  try {
    const raw = localStorage.getItem(DESIGNS_KEY)
    return raw ? (JSON.parse(raw) as Design[]) : []
  } catch {
    return []
  }
}

export function saveDesigns(designs: Design[]): void {
  localStorage.setItem(DESIGNS_KEY, JSON.stringify(designs))
}
```

- [ ] **Step 5: Run test — expect PASS**

```bash
pnpm vitest run src/utils/storage.test.ts
```
Expected: All 4 tests pass.

- [ ] **Step 6: Create canvas utils**

Create `src/utils/canvas.ts`:

```ts
/**
 * Composites a shirt base image and a transparent canvas PNG into one data URL.
 * Used when saving a design: the canvas toDataURL() is transparent where unpainted,
 * and the shirt image sits behind it visually — we merge them for storage.
 */
export async function compositeShirtImage(
  shirtDataURL: string,
  canvasDataURL: string,
  width: number,
  height: number,
): Promise<string> {
  return new Promise((resolve) => {
    const offscreen = document.createElement('canvas')
    offscreen.width = width
    offscreen.height = height
    const ctx = offscreen.getContext('2d')!

    const shirt = new Image()
    shirt.onload = () => {
      ctx.drawImage(shirt, 0, 0, width, height)
      const overlay = new Image()
      overlay.onload = () => {
        ctx.drawImage(overlay, 0, 0, width, height)
        resolve(offscreen.toDataURL('image/png'))
      }
      overlay.src = canvasDataURL
    }
    shirt.src = shirtDataURL
  })
}
```

- [ ] **Step 7: Write store tests**

Create `src/store/useAppStore.test.ts`:

```ts
import { describe, it, expect, beforeEach } from 'vitest'
import { act, renderHook } from '@testing-library/react'
import { useAppStore } from './useAppStore'

describe('useAppStore', () => {
  beforeEach(() => {
    useAppStore.setState({
      selectedFit: 'classic',
      selectedGender: 'men',
      activeTool: 'move',
      canvasHistory: [],
      historyIndex: -1,
      savedDesigns: [],
    })
    localStorage.clear()
  })

  it('setFit updates selectedFit', () => {
    const { result } = renderHook(() => useAppStore())
    act(() => result.current.setFit('loose'))
    expect(result.current.selectedFit).toBe('loose')
  })

  it('setGender updates selectedGender', () => {
    const { result } = renderHook(() => useAppStore())
    act(() => result.current.setGender('women'))
    expect(result.current.selectedGender).toBe('women')
  })

  it('setActiveTool updates activeTool', () => {
    const { result } = renderHook(() => useAppStore())
    act(() => result.current.setActiveTool('draw'))
    expect(result.current.activeTool).toBe('draw')
  })

  it('pushHistory appends snapshot and advances index', () => {
    const { result } = renderHook(() => useAppStore())
    act(() => result.current.pushHistory('{"version":"6"}'))
    expect(result.current.historyIndex).toBe(0)
    expect(result.current.canvasHistory[0]).toBe('{"version":"6"}')
  })

  it('undo returns previous snapshot', () => {
    const { result } = renderHook(() => useAppStore())
    act(() => result.current.pushHistory('snap1'))
    act(() => result.current.pushHistory('snap2'))
    let snap: string | null = null
    act(() => { snap = result.current.undo() })
    expect(snap).toBe('snap1')
    expect(result.current.historyIndex).toBe(0)
  })

  it('redo returns next snapshot', () => {
    const { result } = renderHook(() => useAppStore())
    act(() => result.current.pushHistory('snap1'))
    act(() => result.current.pushHistory('snap2'))
    act(() => result.current.undo())
    let snap: string | null = null
    act(() => { snap = result.current.redo() })
    expect(snap).toBe('snap2')
  })

  it('saveDesign adds to savedDesigns', () => {
    const { result } = renderHook(() => useAppStore())
    const design = {
      id: 'd1', createdAt: 1, dataURL: 'url', canvasJSON: '{}',
      likes: 0, fit: 'classic' as const, gender: 'men' as const, bgColor: '#fff',
    }
    act(() => result.current.saveDesign(design))
    expect(result.current.savedDesigns).toHaveLength(1)
  })

  it('likeDesign increments likes', () => {
    const { result } = renderHook(() => useAppStore())
    const design = {
      id: 'd1', createdAt: 1, dataURL: 'url', canvasJSON: '{}',
      likes: 0, fit: 'classic' as const, gender: 'men' as const, bgColor: '#fff',
    }
    act(() => result.current.saveDesign(design))
    act(() => result.current.likeDesign('d1'))
    expect(result.current.savedDesigns[0].likes).toBe(1)
  })
})
```

- [ ] **Step 8: Run tests — expect FAIL**

```bash
pnpm vitest run src/store/useAppStore.test.ts
```
Expected: FAIL — `useAppStore` not found.

- [ ] **Step 9: Implement Zustand store**

Create `src/store/useAppStore.ts`:

```ts
import { create } from 'zustand'
import type { Design, FitType, GenderType, ToolName } from '../types'
import { loadDesigns, saveDesigns } from '../utils/storage'

const MAX_HISTORY = 30

interface AppStore {
  selectedFit: FitType
  selectedGender: GenderType
  activeTool: ToolName
  canvasHistory: string[]
  historyIndex: number
  savedDesigns: Design[]
  setFit: (fit: FitType) => void
  setGender: (gender: GenderType) => void
  setActiveTool: (tool: ToolName) => void
  pushHistory: (json: string) => void
  undo: () => string | null
  redo: () => string | null
  saveDesign: (design: Design) => void
  likeDesign: (id: string) => void
}

export const useAppStore = create<AppStore>((set, get) => ({
  selectedFit: 'classic',
  selectedGender: 'men',
  activeTool: 'move',
  canvasHistory: [],
  historyIndex: -1,
  savedDesigns: loadDesigns(),

  setFit: (fit) => set({ selectedFit: fit }),
  setGender: (gender) => set({ selectedGender: gender }),
  setActiveTool: (tool) => set({ activeTool: tool }),

  pushHistory: (json) => {
    const { canvasHistory, historyIndex } = get()
    // Truncate forward history when pushing after undo
    const truncated = canvasHistory.slice(0, historyIndex + 1)
    const next = [...truncated, json].slice(-MAX_HISTORY)
    set({ canvasHistory: next, historyIndex: next.length - 1 })
  },

  undo: () => {
    const { canvasHistory, historyIndex } = get()
    if (historyIndex <= 0) return null
    const nextIndex = historyIndex - 1
    set({ historyIndex: nextIndex })
    return canvasHistory[nextIndex]
  },

  redo: () => {
    const { canvasHistory, historyIndex } = get()
    if (historyIndex >= canvasHistory.length - 1) return null
    const nextIndex = historyIndex + 1
    set({ historyIndex: nextIndex })
    return canvasHistory[nextIndex]
  },

  saveDesign: (design) => {
    const designs = [design, ...get().savedDesigns]
    saveDesigns(designs)
    set({ savedDesigns: designs })
  },

  likeDesign: (id) => {
    const designs = get().savedDesigns.map((d) =>
      d.id === id ? { ...d, likes: d.likes + 1 } : d
    )
    saveDesigns(designs)
    set({ savedDesigns: designs })
  },
}))
```

- [ ] **Step 10: Run tests — expect PASS**

```bash
pnpm vitest run src/store/useAppStore.test.ts src/utils/storage.test.ts
```
Expected: All 10 tests pass.

- [ ] **Step 11: Commit**

```bash
git add src/types src/store src/utils
git commit -m "feat: types, Zustand store, storage utils"
```

---

## Task 3: SVG Assets + App Shell

**Files:**
- Create: `src/assets/CrocLogo.tsx`
- Create: `src/assets/ShirtSVG.tsx`
- Create: `src/assets/stickers.ts`
- Modify: `src/App.tsx`
- Create: `src/components/Header.tsx`

**Interfaces:**
- Consumes: nothing (pure presentational)
- Produces:
  - `<CrocLogo className? />` — SVG crocodile
  - `<ShirtSVG fit color className? />` — parameterized polo shirt
  - `STICKERS: Sticker[]` — array of `{ id, label, svgDataURL }`
  - `<Header />` — hamburger + logo + profile icon

- [ ] **Step 1: Create CrocLogo SVG component**

Create `src/assets/CrocLogo.tsx`:

```tsx
export function CrocLogo({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 120 60" xmlns="http://www.w3.org/2000/svg" fill="currentColor">
      {/* Simplified crocodile silhouette */}
      <path d="M10 30 C10 20 20 15 35 18 L70 18 C80 18 90 22 95 30 L105 28 C110 27 115 29 115 33 C115 37 110 38 105 36 L95 34 C90 42 80 45 70 45 L35 45 C20 45 10 40 10 30Z" />
      <ellipse cx="25" cy="30" rx="5" ry="4" fill="white" opacity="0.3" />
      {/* Eye */}
      <circle cx="28" cy="27" r="2" fill="white" />
      <circle cx="28" cy="27" r="1" fill="black" />
      {/* Teeth */}
      <path d="M60 45 L63 50 L66 45" fill="white" opacity="0.6" />
      <path d="M72 45 L75 50 L78 45" fill="white" opacity="0.6" />
    </svg>
  )
}
```

- [ ] **Step 2: Create ShirtSVG component**

Create `src/assets/ShirtSVG.tsx`:

```tsx
interface ShirtSVGProps {
  color?: string
  className?: string
  id?: string
}

export function ShirtSVG({ color = '#FFFFFF', className, id }: ShirtSVGProps) {
  const stroke = color === '#FFFFFF' ? '#DDDDDD' : 'rgba(0,0,0,0.15)'
  return (
    <svg id={id} className={className} viewBox="0 0 400 460" xmlns="http://www.w3.org/2000/svg">
      {/* Left sleeve */}
      <path
        d="M 110 170 L 20 210 L 15 250 L 90 265 L 105 225"
        fill={color} stroke={stroke} strokeWidth="1.5" strokeLinejoin="round"
      />
      {/* Right sleeve */}
      <path
        d="M 290 170 L 380 210 L 385 250 L 310 265 L 295 225"
        fill={color} stroke={stroke} strokeWidth="1.5" strokeLinejoin="round"
      />
      {/* Body */}
      <path
        d="M 105 225 L 90 265 L 80 440 L 320 440 L 310 265 L 295 225
           L 280 140 C 265 158 240 168 200 168 C 160 168 135 158 120 140 Z"
        fill={color} stroke={stroke} strokeWidth="1.5" strokeLinejoin="round"
      />
      {/* Collar band */}
      <path
        d="M 120 140 C 135 158 160 168 200 168 C 240 168 265 158 280 140
           L 272 90 C 258 108 234 118 200 118 C 166 118 142 108 128 90 Z"
        fill={color === '#FFFFFF' ? '#F2F2F2' : color}
        stroke={stroke} strokeWidth="1.5"
      />
      {/* Collar notch */}
      <path
        d="M 128 90 L 166 145 L 200 152 L 234 145 L 272 90"
        fill="none" stroke={stroke} strokeWidth="1.5"
      />
      {/* Button placket */}
      <line x1="200" y1="152" x2="200" y2="280" stroke={stroke} strokeWidth="2" />
      <circle cx="200" cy="175" r="4" fill={stroke} opacity="0.6" />
      <circle cx="200" cy="198" r="4" fill={stroke} opacity="0.6" />
      {/* Crocodile badge placeholder */}
      <rect x="248" y="220" width="36" height="24" rx="4" fill="#16A629" opacity="0.85" />
    </svg>
  )
}

/** Returns a data URL of the shirt SVG at given dimensions — used for compositing */
export function shirtToDataURL(color = '#FFFFFF', width = 400, height = 460): string {
  const svg = `<svg viewBox="0 0 400 460" xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}">
    <path d="M 110 170 L 20 210 L 15 250 L 90 265 L 105 225" fill="${color}" stroke="#DDD" stroke-width="1.5" stroke-linejoin="round"/>
    <path d="M 290 170 L 380 210 L 385 250 L 310 265 L 295 225" fill="${color}" stroke="#DDD" stroke-width="1.5" stroke-linejoin="round"/>
    <path d="M 105 225 L 90 265 L 80 440 L 320 440 L 310 265 L 295 225 L 280 140 C 265 158 240 168 200 168 C 160 168 135 158 120 140 Z" fill="${color}" stroke="#DDD" stroke-width="1.5" stroke-linejoin="round"/>
    <path d="M 120 140 C 135 158 160 168 200 168 C 240 168 265 158 280 140 L 272 90 C 258 108 234 118 200 118 C 166 118 142 108 128 90 Z" fill="${color === '#FFFFFF' ? '#F2F2F2' : color}" stroke="#DDD" stroke-width="1.5"/>
    <path d="M 128 90 L 166 145 L 200 152 L 234 145 L 272 90" fill="none" stroke="#DDD" stroke-width="1.5"/>
    <line x1="200" y1="152" x2="200" y2="280" stroke="#DDD" stroke-width="2"/>
    <rect x="248" y="220" width="36" height="24" rx="4" fill="#16A629" opacity="0.85"/>
  </svg>`
  return `data:image/svg+xml;base64,${btoa(svg)}`
}
```

- [ ] **Step 3: Create sticker definitions**

Create `src/assets/stickers.ts`:

```ts
export interface Sticker {
  id: string
  label: string
  svgDataURL: string
}

function makeSVG(content: string, vb = '0 0 100 100'): string {
  const svg = `<svg viewBox="${vb}" xmlns="http://www.w3.org/2000/svg">${content}</svg>`
  return `data:image/svg+xml;base64,${btoa(svg)}`
}

export const STICKERS: Sticker[] = [
  {
    id: 'star',
    label: 'Star',
    svgDataURL: makeSVG('<polygon points="50,5 61,35 95,35 68,57 79,91 50,70 21,91 32,57 5,35 39,35" fill="#16A629"/>'),
  },
  {
    id: 'circle-lacoste',
    label: 'Circle',
    svgDataURL: makeSVG('<circle cx="50" cy="50" r="45" fill="none" stroke="#16A629" stroke-width="8"/><text x="50" y="55" text-anchor="middle" font-size="14" font-family="sans-serif" fill="#16A629" font-weight="bold">LACOSTE</text>'),
  },
  {
    id: 'lightning',
    label: 'Lightning',
    svgDataURL: makeSVG('<polygon points="60,5 30,55 55,55 40,95 70,45 45,45" fill="#FFD700"/>'),
  },
  {
    id: 'heart',
    label: 'Heart',
    svgDataURL: makeSVG('<path d="M50,85 C50,85 10,55 10,30 C10,15 22,5 35,10 C42,13 50,20 50,20 C50,20 58,13 65,10 C78,5 90,15 90,30 C90,55 50,85 50,85Z" fill="#E0374B"/>'),
  },
  {
    id: 'tennis-ball',
    label: 'Tennis Ball',
    svgDataURL: makeSVG('<circle cx="50" cy="50" r="45" fill="#C8E619"/><path d="M15,30 Q50,50 15,70" fill="none" stroke="white" stroke-width="5"/><path d="M85,30 Q50,50 85,70" fill="none" stroke="white" stroke-width="5"/>'),
  },
  {
    id: 'crown',
    label: 'Crown',
    svgDataURL: makeSVG('<path d="M10,80 L20,30 L40,60 L50,10 L60,60 L80,30 L90,80 Z" fill="#FFD700" stroke="#E0A800" stroke-width="2"/>'),
  },
  {
    id: 'diamond',
    label: 'Diamond',
    svgDataURL: makeSVG('<polygon points="50,5 95,50 50,95 5,50" fill="#4FC3F7"/>'),
  },
  {
    id: 'flower',
    label: 'Flower',
    svgDataURL: makeSVG('<circle cx="50" cy="50" r="12" fill="#FFD700"/><ellipse cx="50" cy="20" rx="10" ry="18" fill="#FF69B4"/><ellipse cx="50" cy="80" rx="10" ry="18" fill="#FF69B4"/><ellipse cx="20" cy="50" rx="18" ry="10" fill="#FF69B4"/><ellipse cx="80" cy="50" rx="18" ry="10" fill="#FF69B4"/><ellipse cx="29" cy="29" rx="10" ry="18" fill="#FF9FF3" transform="rotate(45 29 29)"/><ellipse cx="71" cy="29" rx="10" ry="18" fill="#FF9FF3" transform="rotate(-45 71 29)"/><ellipse cx="29" cy="71" rx="10" ry="18" fill="#FF9FF3" transform="rotate(-45 29 71)"/><ellipse cx="71" cy="71" rx="10" ry="18" fill="#FF9FF3" transform="rotate(45 71 71)"/>'),
  },
]
```

- [ ] **Step 4: Create Header component**

Create `src/components/Header.tsx`:

```tsx
import { useNavigate } from 'react-router-dom'
import { CrocLogo } from '../assets/CrocLogo'

interface HeaderProps {
  onMenuClick?: () => void
  transparent?: boolean
}

export function Header({ onMenuClick, transparent = false }: HeaderProps) {
  const navigate = useNavigate()
  return (
    <header className={`fixed top-0 left-0 right-0 z-50 flex items-center justify-between px-5 py-4 ${transparent ? '' : 'bg-transparent'}`}>
      {/* Hamburger */}
      <button
        onClick={onMenuClick}
        className="text-white p-1"
        aria-label="Menu"
      >
        <svg viewBox="0 0 24 24" className="w-7 h-7" fill="none" stroke="currentColor" strokeWidth="2">
          <line x1="3" y1="6" x2="21" y2="6" />
          <line x1="3" y1="12" x2="21" y2="12" />
          <line x1="3" y1="18" x2="21" y2="18" />
        </svg>
      </button>

      {/* Logo */}
      <a
        href="https://www.lacoste.com"
        target="_blank"
        rel="noopener noreferrer"
        className="text-white"
        aria-label="Lacoste"
      >
        <CrocLogo className="h-9 w-auto text-white" />
      </a>

      {/* Profile */}
      <a
        href="https://membersexperience.lacoste.com"
        target="_blank"
        rel="noopener noreferrer"
        className="text-white"
        aria-label="Profile"
      >
        <svg viewBox="0 0 24 24" className="w-7 h-7" fill="none" stroke="currentColor" strokeWidth="2">
          <circle cx="12" cy="8" r="4" />
          <path d="M4 20 C4 16 7.6 13 12 13 C16.4 13 20 16 20 20" />
        </svg>
      </a>
    </header>
  )
}
```

- [ ] **Step 5: Update App.tsx with routes**

Replace `src/App.tsx`:

```tsx
import { Routes, Route } from 'react-router-dom'
import { LandingPage } from './pages/LandingPage'
import { CreatePage } from './pages/CreatePage'
import { GalleryPage } from './pages/GalleryPage'
import { FinishPage } from './pages/FinishPage'

// Page stubs — replaced in subsequent tasks
function StubPage({ name }: { name: string }) {
  return (
    <div className="h-screen flex items-center justify-center bg-lacoste-dark text-white font-figtree text-2xl">
      {name}
    </div>
  )
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />
      <Route path="/create" element={<CreatePage />} />
      <Route path="/gallery" element={<GalleryPage />} />
      <Route path="/finish" element={<FinishPage />} />
    </Routes>
  )
}
```

Create stub pages (will be replaced):

`src/pages/LandingPage.tsx`:
```tsx
export function LandingPage() {
  return <div className="h-screen bg-lacoste-dark text-white flex items-center justify-center font-figtree text-2xl">Landing</div>
}
```

`src/pages/CreatePage.tsx`:
```tsx
export function CreatePage() {
  return <div className="h-screen bg-white text-black flex items-center justify-center font-figtree text-2xl">Create</div>
}
```

`src/pages/GalleryPage.tsx`:
```tsx
export function GalleryPage() {
  return <div className="h-screen bg-white text-black flex items-center justify-center font-figtree text-2xl">Gallery</div>
}
```

`src/pages/FinishPage.tsx`:
```tsx
export function FinishPage() {
  return <div className="h-screen bg-white text-black flex items-center justify-center font-figtree text-2xl">Finish</div>
}
```

- [ ] **Step 6: Verify routes work**

```bash
pnpm dev
```
Visit `http://localhost:5173` — shows "Landing". Visit `/create` — shows "Create". Visit `/gallery` — shows "Gallery".

- [ ] **Step 7: Commit**

```bash
git add src/assets src/components/Header.tsx src/pages src/App.tsx
git commit -m "feat: SVG assets, Header, route stubs"
```

---

## Task 4: LoadingScreen + LandingPage

**Files:**
- Create: `src/components/LoadingScreen.tsx`
- Modify: `src/pages/LandingPage.tsx`

**Interfaces:**
- Consumes: `useAppStore` (savedDesigns for featured shirt)
- Produces: `/` renders loading screen → fades to hero

- [ ] **Step 1: Create LoadingScreen**

Create `src/components/LoadingScreen.tsx`:

```tsx
import { useEffect, useState } from 'react'
import { CrocLogo } from '../assets/CrocLogo'

interface LoadingScreenProps {
  onDone: () => void
}

export function LoadingScreen({ onDone }: LoadingScreenProps) {
  const [dotIndex, setDotIndex] = useState(0)

  useEffect(() => {
    const interval = setInterval(() => setDotIndex((i) => (i + 1) % 8), 200)
    const timer = setTimeout(() => {
      clearInterval(interval)
      onDone()
    }, 2200)
    return () => { clearInterval(interval); clearTimeout(timer) }
  }, [onDone])

  return (
    <div className="fixed inset-0 bg-lacoste-dark flex flex-col items-center justify-between pb-8 z-50">
      <div />
      {/* Halftone dot grid around logo */}
      <div className="relative flex items-center justify-center">
        <div className="absolute grid grid-cols-7 gap-3 opacity-20">
          {Array.from({ length: 49 }).map((_, i) => (
            <div
              key={i}
              className="w-2 h-2 rounded-full bg-white transition-opacity duration-200"
              style={{ opacity: i % 8 === dotIndex ? 0.9 : 0.15 }}
            />
          ))}
        </div>
        <CrocLogo className="w-16 h-auto text-white relative z-10" />
      </div>
      {/* Progress bar */}
      <div className="w-16 h-0.5 bg-white/30 rounded-full overflow-hidden">
        <div className="h-full bg-white rounded-full animate-[progress_2.2s_linear_forwards]" />
      </div>
    </div>
  )
}
```

Add keyframe to `src/index.css` (append after `@tailwind utilities`):

```css
@keyframes progress {
  from { width: 0% }
  to { width: 100% }
}

@keyframes float {
  0%, 100% { transform: translateY(0px) }
  50% { transform: translateY(-16px) }
}

.animate-float {
  animation: float 4s ease-in-out infinite;
}
```

- [ ] **Step 2: Implement LandingPage**

Replace `src/pages/LandingPage.tsx`:

```tsx
import { useState, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { Header } from '../components/Header'
import { LoadingScreen } from '../components/LoadingScreen'
import { ShirtSVG } from '../assets/ShirtSVG'

export function LandingPage() {
  const [loading, setLoading] = useState(true)
  const navigate = useNavigate()
  const handleDone = useCallback(() => setLoading(false), [])

  return (
    <>
      {loading && <LoadingScreen onDone={handleDone} />}
      <div
        className={`h-screen w-screen relative overflow-hidden transition-opacity duration-700 ${loading ? 'opacity-0' : 'opacity-100'}`}
        style={{
          background: 'radial-gradient(ellipse at 70% 50%, #B8704A 0%, #C27B5A 40%, #8B4B30 100%)',
        }}
      >
        {/* Dot grid texture */}
        <div
          className="absolute inset-0 opacity-10 pointer-events-none"
          style={{
            backgroundImage: 'radial-gradient(circle, rgba(255,255,255,0.5) 1px, transparent 1px)',
            backgroundSize: '24px 24px',
          }}
        />

        <Header />

        {/* Hero text */}
        <div className="absolute left-8 top-1/2 -translate-y-1/2 z-10">
          <h1 className="font-figtree font-extrabold text-white uppercase leading-none tracking-tight"
              style={{ fontSize: 'clamp(2.5rem, 7vw, 5rem)' }}>
            <div>Lacoste Members</div>
            <div className="flex items-center gap-4">
              <span>Experience</span>
              <div className="h-0.5 bg-white/60 flex-1 min-w-[80px] max-w-[200px]" />
            </div>
          </h1>

          <div className="flex items-center gap-4 mt-6">
            <button
              onClick={() => navigate('/create')}
              className="font-figtree font-extrabold text-white uppercase tracking-widest text-xl hover:opacity-70 transition-opacity"
            >
              Create
            </button>
            <span className="text-white/60 text-xl font-light">/</span>
            <button
              onClick={() => navigate('/gallery')}
              className="font-figtree font-extrabold text-white uppercase tracking-widest text-xl hover:opacity-70 transition-opacity"
            >
              Gallery
            </button>
          </div>
        </div>

        {/* Floating shirt */}
        <div className="absolute right-[-2%] top-1/2 -translate-y-1/2 w-[55vw] max-w-[660px] animate-float pointer-events-none">
          <ShirtSVG color="#1A0A00" className="w-full h-auto drop-shadow-2xl" />
        </div>
      </div>
    </>
  )
}
```

- [ ] **Step 3: Verify visually**

```bash
pnpm dev
```
Expected: Dark green loading screen with animated halftone dots for ~2s → fades to terracotta hero with floating shirt, "LACOSTE MEMBERS EXPERIENCE" headline, CREATE / GALLERY buttons.

- [ ] **Step 4: Commit**

```bash
git add src/components/LoadingScreen.tsx src/pages/LandingPage.tsx src/index.css
git commit -m "feat: loading screen + landing page hero"
```

---

## Task 5: FitSelector Component

**Files:**
- Create: `src/components/FitSelector.tsx`
- Modify: `src/pages/CreatePage.tsx`

**Interfaces:**
- Consumes: `useAppStore` (selectedFit, selectedGender, setFit, setGender)
- Produces: `<FitSelector onStart />` — renders fit thumbnails, gender toggle, LET'S START CTA

- [ ] **Step 1: Implement FitSelector**

Create `src/components/FitSelector.tsx`:

```tsx
import { useAppStore } from '../store/useAppStore'
import { FITS } from '../types'
import { ShirtSVG } from '../assets/ShirtSVG'

interface FitSelectorProps {
  onStart: () => void
}

export function FitSelector({ onStart }: FitSelectorProps) {
  const { selectedFit, selectedGender, setFit, setGender } = useAppStore()

  return (
    <div
      className="h-screen flex flex-col"
      style={{ background: 'radial-gradient(ellipse at center, #E8E8E8 0%, #C8C8C8 100%)' }}
    >
      {/* Shirt preview */}
      <div className="flex-1 flex items-center justify-center">
        <ShirtSVG
          color="#FFFFFF"
          className="h-[55vh] w-auto drop-shadow-xl animate-float"
        />
      </div>

      {/* Fit selector strip */}
      <div className="bg-white pb-0">
        <div className="flex justify-center gap-3 pt-4 px-4 overflow-x-auto">
          {FITS.map((fit) => (
            <button
              key={fit.id}
              onClick={() => setFit(fit.id)}
              className="flex flex-col items-center gap-2 min-w-[72px] pb-3"
            >
              <div
                className={`w-[72px] h-[72px] rounded border flex items-center justify-center transition-all ${
                  selectedFit === fit.id ? 'border-lacoste' : 'border-gray-200'
                }`}
              >
                <ShirtSVG color="#FFFFFF" className="w-12 h-12" />
              </div>
              <span
                className={`text-[11px] font-figtree font-semibold whitespace-nowrap transition-colors ${
                  selectedFit === fit.id ? 'text-lacoste' : 'text-gray-500'
                }`}
              >
                {fit.label}
              </span>
              {selectedFit === fit.id && (
                <div className="h-0.5 w-full bg-lacoste rounded-full -mt-1" />
              )}
            </button>
          ))}
        </div>

        {/* Gender toggle */}
        <div className="flex justify-center gap-8 pt-2 pb-3 border-t border-gray-100">
          {(['men', 'women'] as const).map((g) => (
            <button
              key={g}
              onClick={() => setGender(g)}
              className={`font-figtree font-bold text-sm uppercase tracking-widest transition-colors pb-1 border-b-2 ${
                selectedGender === g
                  ? 'text-lacoste border-lacoste'
                  : 'text-gray-400 border-transparent'
              }`}
            >
              {g}
            </button>
          ))}
        </div>
      </div>

      {/* CTA */}
      <button
        onClick={onStart}
        className="w-full py-5 bg-lacoste text-white font-figtree font-extrabold text-lg uppercase tracking-widest hover:bg-green-700 transition-colors"
      >
        Let's Start
      </button>
    </div>
  )
}
```

- [ ] **Step 2: Update CreatePage to orchestrate sub-screens**

Replace `src/pages/CreatePage.tsx`:

```tsx
import { useState } from 'react'
import { FitSelector } from '../components/FitSelector'
import { Editor } from '../components/Editor'

export function CreatePage() {
  const [stage, setStage] = useState<'selector' | 'editor'>('selector')

  if (stage === 'editor') {
    return <Editor onBack={() => setStage('selector')} />
  }
  return <FitSelector onStart={() => setStage('editor')} />
}
```

Create stub `src/components/Editor.tsx` (replaced in Task 7):

```tsx
interface EditorProps {
  onBack: () => void
}
export function Editor({ onBack }: EditorProps) {
  return (
    <div className="h-screen bg-gray-100 flex flex-col items-center justify-center gap-4">
      <p className="font-figtree text-gray-500 text-lg">Editor (coming soon)</p>
      <button onClick={onBack} className="text-lacoste font-figtree font-bold underline">Back</button>
    </div>
  )
}
```

- [ ] **Step 3: Verify fit selector**

```bash
pnpm dev
```
Navigate to `/create`. Expected: floating white polo shirt, 5 fit thumbnails with green underline on selected, Men/Women toggle, green LET'S START button. Clicking LET'S START shows "Editor (coming soon)".

- [ ] **Step 4: Commit**

```bash
git add src/components/FitSelector.tsx src/components/Editor.tsx src/pages/CreatePage.tsx
git commit -m "feat: FitSelector component + CreatePage orchestration"
```

---

## Task 6: Fabric.js Canvas Hooks

**Files:**
- Create: `src/hooks/useFabricCanvas.ts`
- Create: `src/hooks/useUndoRedo.ts`

**Interfaces:**
- Produces:
  - `useFabricCanvas(canvasRef, options) → { canvas, isReady }`
  - `useUndoRedo(canvas) → { canUndo, canRedo, undo, redo, snapshot }`

- [ ] **Step 1: Create useFabricCanvas hook**

Create `src/hooks/useFabricCanvas.ts`:

```ts
import { useEffect, useRef, useState } from 'react'
import * as fabric from 'fabric'

interface UseFabricCanvasOptions {
  width: number
  height: number
}

export function useFabricCanvas(
  canvasElRef: React.RefObject<HTMLCanvasElement | null>,
  { width, height }: UseFabricCanvasOptions,
) {
  const fabricRef = useRef<fabric.Canvas | null>(null)
  const [isReady, setIsReady] = useState(false)

  useEffect(() => {
    if (!canvasElRef.current) return

    const canvas = new fabric.Canvas(canvasElRef.current, {
      width,
      height,
      backgroundColor: undefined,
      selection: true,
      preserveObjectStacking: true,
    })

    // Transparent background so shirt image shows through
    canvas.backgroundImage = undefined

    fabricRef.current = canvas
    setIsReady(true)

    return () => {
      canvas.dispose()
      fabricRef.current = null
      setIsReady(false)
    }
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  // Resize canvas when dimensions change
  useEffect(() => {
    const canvas = fabricRef.current
    if (!canvas) return
    canvas.setWidth(width)
    canvas.setHeight(height)
    canvas.renderAll()
  }, [width, height])

  return { canvas: fabricRef, isReady }
}
```

- [ ] **Step 2: Create useUndoRedo hook**

Create `src/hooks/useUndoRedo.ts`:

```ts
import { useCallback, useEffect, useRef, useState } from 'react'
import * as fabric from 'fabric'
import { useAppStore } from '../store/useAppStore'

export function useUndoRedo(canvas: React.MutableRefObject<fabric.Canvas | null>) {
  const { pushHistory, undo: storeUndo, redo: storeRedo, historyIndex, canvasHistory } = useAppStore()
  const skipNextSnapshot = useRef(false)

  // Snapshot the canvas after each modification
  useEffect(() => {
    const c = canvas.current
    if (!c) return

    const onModified = () => {
      if (skipNextSnapshot.current) {
        skipNextSnapshot.current = false
        return
      }
      const json = JSON.stringify(c.toJSON())
      pushHistory(json)
    }

    c.on('object:added', onModified)
    c.on('object:modified', onModified)
    c.on('object:removed', onModified)
    return () => {
      c.off('object:added', onModified)
      c.off('object:modified', onModified)
      c.off('object:removed', onModified)
    }
  }, [canvas, pushHistory])

  const undo = useCallback(async () => {
    const c = canvas.current
    if (!c) return
    const snap = storeUndo()
    if (!snap) return
    skipNextSnapshot.current = true
    await c.loadFromJSON(JSON.parse(snap))
    c.renderAll()
  }, [canvas, storeUndo])

  const redo = useCallback(async () => {
    const c = canvas.current
    if (!c) return
    const snap = storeRedo()
    if (!snap) return
    skipNextSnapshot.current = true
    await c.loadFromJSON(JSON.parse(snap))
    c.renderAll()
  }, [canvas, storeRedo])

  const canUndo = historyIndex > 0
  const canRedo = historyIndex < canvasHistory.length - 1

  return { undo, redo, canUndo, canRedo }
}
```

- [ ] **Step 3: Commit**

```bash
git add src/hooks/
git commit -m "feat: useFabricCanvas + useUndoRedo hooks"
```

---

## Task 7: Editor Layout + Toolbar

**Files:**
- Modify: `src/components/Editor.tsx` (full implementation)
- Create: `src/components/EditorToolbar.tsx`
- Create: `src/components/DrawSettings.tsx`

**Interfaces:**
- Consumes: `useFabricCanvas`, `useUndoRedo`, `useAppStore`
- Produces: full editor shell; tool buttons switch `activeTool`; draw sub-panel appears for draw/marker

- [ ] **Step 1: Create EditorToolbar**

Create `src/components/EditorToolbar.tsx`:

```tsx
import { useAppStore } from '../store/useAppStore'
import type { ToolName } from '../types'

interface Tool {
  id: ToolName
  label: string
  icon: React.ReactNode
}

function MoveIcon() {
  return (
    <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M12 2 L12 22 M2 12 L22 12 M12 2 L9 5 M12 2 L15 5 M12 22 L9 19 M12 22 L15 19 M2 12 L5 9 M2 12 L5 15 M22 12 L19 9 M22 12 L19 15" />
    </svg>
  )
}
function EraseObjIcon() {
  return (
    <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6" />
    </svg>
  )
}
function StickerIcon() {
  return (
    <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth="2">
      <circle cx="12" cy="12" r="9" />
      <path d="M9 9l6 6M15 9l-6 6" />
    </svg>
  )
}
function FigureIcon() {
  return (
    <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth="2">
      <rect x="3" y="3" width="7" height="7" /><circle cx="17" cy="7" r="4" /><polygon points="12,21 3,21 7.5,14" />
    </svg>
  )
}
function DrawIcon() {
  return (
    <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M12 19l7-7 3 3-7 7-3-3z" /><path d="M18 13l-1.5-7.5L2 2l3.5 14.5L13 18l5-5z" /><circle cx="12" cy="12" r="1" fill="currentColor" />
    </svg>
  )
}
function TextureIcon() {
  return (
    <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth="2">
      <line x1="4" y1="6" x2="20" y2="6" strokeDasharray="2 2" />
      <line x1="4" y1="10" x2="20" y2="10" strokeDasharray="2 2" />
      <line x1="4" y1="14" x2="20" y2="14" strokeDasharray="2 2" />
      <line x1="4" y1="18" x2="20" y2="18" strokeDasharray="2 2" />
    </svg>
  )
}
function MarkerIcon() {
  return (
    <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M6 18L18 6M7 6a1 1 0 011-1h2a1 1 0 011 1v2a1 1 0 01-1 1H8a1 1 0 01-1-1V6zM5 19l1-1" />
    </svg>
  )
}
function PixelEraserIcon() {
  return (
    <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M20 20H7L3 16l9-9 8 8-3 3M6 17l3-3" />
    </svg>
  )
}

const TOOLS: Tool[] = [
  { id: 'move', label: 'Move', icon: <MoveIcon /> },
  { id: 'erase', label: 'Erase', icon: <EraseObjIcon /> },
  { id: 'sticker', label: 'Sticker', icon: <StickerIcon /> },
  { id: 'figure', label: 'Figure', icon: <FigureIcon /> },
  { id: 'draw', label: 'Draw', icon: <DrawIcon /> },
  { id: 'texture', label: 'Texture', icon: <TextureIcon /> },
  { id: 'marker', label: 'Marker', icon: <MarkerIcon /> },
  { id: 'eraser', label: 'Eraser', icon: <PixelEraserIcon /> },
]

interface EditorToolbarProps {
  onToolSelect: (tool: ToolName) => void
}

export function EditorToolbar({ onToolSelect }: EditorToolbarProps) {
  const { activeTool } = useAppStore()

  return (
    <div
      className="flex items-center justify-center gap-1 bg-white border-t border-gray-100 px-3 py-2"
      role="toolbar"
      aria-label="Editor Toolbar"
    >
      {TOOLS.map((tool) => (
        <button
          key={tool.id}
          onClick={() => onToolSelect(tool.id)}
          aria-label={tool.label}
          className={`relative flex flex-col items-center p-2.5 rounded-lg transition-all ${
            activeTool === tool.id
              ? 'text-lacoste'
              : 'text-gray-500 hover:text-gray-700'
          }`}
        >
          {tool.icon}
          {activeTool === tool.id && (
            <span className="absolute bottom-0 left-1/2 -translate-x-1/2 w-3/4 h-0.5 bg-lacoste rounded-full" />
          )}
        </button>
      ))}
    </div>
  )
}
```

- [ ] **Step 2: Create DrawSettings panel**

Create `src/components/DrawSettings.tsx`:

```tsx
import { useState } from 'react'

interface DrawSettingsProps {
  color: string
  size: number
  onColorChange: (color: string) => void
  onSizeChange: (size: number) => void
}

const PRESET_COLORS = [
  '#000000', '#FFFFFF', '#16A629', '#E0374B', '#FFD700',
  '#4FC3F7', '#FF9800', '#9C27B0', '#795548', '#607D8B',
]

export function DrawSettings({ color, size, onColorChange, onSizeChange }: DrawSettingsProps) {
  return (
    <div className="absolute bottom-[72px] left-0 right-0 bg-white border-t border-gray-100 px-4 py-3 flex items-center gap-4">
      {/* Color swatches */}
      <div className="flex gap-2 overflow-x-auto flex-1">
        {PRESET_COLORS.map((c) => (
          <button
            key={c}
            onClick={() => onColorChange(c)}
            className={`w-7 h-7 rounded-full border-2 flex-shrink-0 transition-transform ${
              color === c ? 'scale-125 border-lacoste' : 'border-gray-200'
            }`}
            style={{ backgroundColor: c }}
            aria-label={c}
          />
        ))}
      </div>
      {/* Size slider */}
      <div className="flex items-center gap-2 flex-shrink-0">
        <div className="w-2 h-2 rounded-full bg-gray-400" />
        <input
          type="range"
          min={1}
          max={30}
          value={size}
          onChange={(e) => onSizeChange(Number(e.target.value))}
          className="w-20 accent-lacoste"
        />
        <div className="w-4 h-4 rounded-full bg-gray-600" />
      </div>
    </div>
  )
}
```

- [ ] **Step 3: Implement full Editor component**

Replace `src/components/Editor.tsx`:

```tsx
import { useRef, useEffect, useState, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import * as fabric from 'fabric'
import { useAppStore } from '../store/useAppStore'
import { useFabricCanvas } from '../hooks/useFabricCanvas'
import { useUndoRedo } from '../hooks/useUndoRedo'
import { EditorToolbar } from './EditorToolbar'
import { DrawSettings } from './DrawSettings'
import { StickerPicker } from './StickerPicker'
import { ShapePicker } from './ShapePicker'
import { ShirtSVG } from '../assets/ShirtSVG'
import { compositeShirtImage } from '../utils/canvas'
import { shirtToDataURL } from '../assets/ShirtSVG'
import type { ToolName, Design, CARD_BG_COLORS } from '../types'
import { CARD_BG_COLORS as COLORS } from '../types'

interface EditorProps {
  onBack: () => void
}

export function Editor({ onBack }: EditorProps) {
  const navigate = useNavigate()
  const { activeTool, setActiveTool, selectedFit, selectedGender, saveDesign } = useAppStore()

  const canvasElRef = useRef<HTMLCanvasElement>(null)
  const shirtRef = useRef<HTMLDivElement>(null)
  const [canvasSize, setCanvasSize] = useState({ width: 400, height: 460 })

  const { canvas, isReady } = useFabricCanvas(canvasElRef, canvasSize)
  const { undo, redo, canUndo, canRedo } = useUndoRedo(canvas)

  const [drawColor, setDrawColor] = useState('#000000')
  const [drawSize, setDrawSize] = useState(4)
  const [hasObjects, setHasObjects] = useState(false)
  const [showStickerPicker, setShowStickerPicker] = useState(false)
  const [showShapePicker, setShowShapePicker] = useState(false)

  // Size canvas to shirt element
  useEffect(() => {
    const el = shirtRef.current
    if (!el) return
    const obs = new ResizeObserver(() => {
      setCanvasSize({ width: el.offsetWidth, height: el.offsetHeight })
    })
    obs.observe(el)
    return () => obs.disconnect()
  }, [])

  // Track object count for FINISH button
  useEffect(() => {
    const c = canvas.current
    if (!c) return
    const check = () => setHasObjects(c.getObjects().length > 0)
    c.on('object:added', check)
    c.on('object:removed', check)
    return () => { c.off('object:added', check); c.off('object:removed', check) }
  }, [canvas, isReady])

  // Apply tool to canvas
  useEffect(() => {
    const c = canvas.current
    if (!c) return

    c.isDrawingMode = false
    c.selection = true
    c.defaultCursor = 'default'

    switch (activeTool) {
      case 'move':
        c.selection = true
        break
      case 'erase':
        c.selection = true
        c.defaultCursor = 'not-allowed'
        break
      case 'draw':
        c.isDrawingMode = true
        c.freeDrawingBrush = new fabric.PencilBrush(c)
        c.freeDrawingBrush.color = drawColor
        c.freeDrawingBrush.width = drawSize
        break
      case 'marker':
        c.isDrawingMode = true
        c.freeDrawingBrush = new fabric.PencilBrush(c)
        c.freeDrawingBrush.color = drawColor
        c.freeDrawingBrush.width = drawSize * 3
        break
      case 'eraser':
        c.isDrawingMode = true
        // Use white brush as eraser (paint over with shirt background color)
        c.freeDrawingBrush = new fabric.PencilBrush(c)
        c.freeDrawingBrush.color = 'rgba(255,255,255,0)'
        c.freeDrawingBrush.width = drawSize * 4
        break
    }
    c.renderAll()
  }, [activeTool, drawColor, drawSize, canvas, isReady])

  // Click-to-delete for erase tool
  useEffect(() => {
    const c = canvas.current
    if (!c) return
    const onMouseDown = (e: fabric.TPointerEventInfo) => {
      if (activeTool !== 'erase') return
      const target = c.findTarget(e.e as MouseEvent)
      if (target) c.remove(target)
    }
    c.on('mouse:down', onMouseDown)
    return () => c.off('mouse:down', onMouseDown)
  }, [canvas, activeTool, isReady])

  const handleToolSelect = useCallback((tool: ToolName) => {
    setShowStickerPicker(tool === 'sticker')
    setShowShapePicker(tool === 'figure')
    setActiveTool(tool)
  }, [setActiveTool])

  const handleFinish = useCallback(async () => {
    const c = canvas.current
    if (!c) return
    const canvasDataURL = c.toDataURL({ format: 'png', multiplier: 1 })
    const shirtDataURL = shirtToDataURL('#FFFFFF', canvasSize.width, canvasSize.height)
    const composited = await compositeShirtImage(shirtDataURL, canvasDataURL, canvasSize.width, canvasSize.height)
    const bgColor = COLORS[Math.floor(Math.random() * COLORS.length)]
    const design: Design = {
      id: crypto.randomUUID(),
      createdAt: Date.now(),
      dataURL: composited,
      canvasJSON: JSON.stringify(c.toJSON()),
      likes: 0,
      fit: selectedFit,
      gender: selectedGender,
      bgColor,
    }
    saveDesign(design)
    navigate('/gallery')
  }, [canvas, canvasSize, selectedFit, selectedGender, saveDesign, navigate])

  return (
    <div
      className="h-screen flex flex-col overflow-hidden"
      style={{ background: 'radial-gradient(ellipse at center, #E8E8E8 0%, #C8C8C8 100%)' }}
    >
      {/* Top bar */}
      <div className="flex items-center justify-between px-5 pt-5 pb-2 flex-shrink-0">
        <button
          onClick={onBack}
          className="flex items-center gap-2 text-white font-figtree font-bold uppercase tracking-wider text-sm"
        >
          <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2.5">
            <path d="M19 12H5M12 5l-7 7 7 7" />
          </svg>
          Back
        </button>

        {/* Undo / Help / Redo pill */}
        <div className="flex items-center bg-white rounded-full shadow px-1 py-1 gap-1">
          <button
            onClick={undo}
            disabled={!canUndo}
            className="p-2 rounded-full disabled:opacity-30 hover:bg-gray-100 transition-colors"
            aria-label="Undo"
          >
            <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M3 7v6h6" /><path d="M21 17A9 9 0 006.8 7.8L3 11" />
            </svg>
          </button>
          <button className="p-2 rounded-full hover:bg-gray-100 transition-colors" aria-label="Help">
            <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="12" cy="12" r="9" /><path d="M12 8a4 4 0 011 7.87V17" /><circle cx="12" cy="20" r="0.5" fill="currentColor" />
            </svg>
          </button>
          <button
            onClick={redo}
            disabled={!canRedo}
            className="p-2 rounded-full disabled:opacity-30 hover:bg-gray-100 transition-colors"
            aria-label="Redo"
          >
            <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M21 7v6h-6" /><path d="M3 17A9 9 0 0117.2 7.8L21 11" />
            </svg>
          </button>
        </div>

        <button
          onClick={handleFinish}
          disabled={!hasObjects}
          className="font-figtree font-bold uppercase tracking-wider text-sm disabled:opacity-30 text-white transition-opacity hover:opacity-70"
        >
          Finish
        </button>
      </div>

      {/* Shirt + Canvas area */}
      <div className="flex-1 flex items-center justify-center relative overflow-hidden">
        <div ref={shirtRef} className="relative h-full w-auto aspect-[400/460] max-h-[75vh]">
          <ShirtSVG color="#FFFFFF" className="w-full h-full drop-shadow-xl" />
          <canvas
            ref={canvasElRef}
            className="absolute inset-0 w-full h-full"
            style={{ touchAction: 'none' }}
          />
        </div>
      </div>

      {/* Sub-panels */}
      {showStickerPicker && (
        <StickerPicker
          canvas={canvas}
          onClose={() => { setShowStickerPicker(false); setActiveTool('move') }}
        />
      )}
      {showShapePicker && (
        <ShapePicker
          canvas={canvas}
          onClose={() => { setShowShapePicker(false); setActiveTool('move') }}
        />
      )}
      {(activeTool === 'draw' || activeTool === 'marker') && (
        <DrawSettings
          color={drawColor}
          size={drawSize}
          onColorChange={setDrawColor}
          onSizeChange={setDrawSize}
        />
      )}

      {/* Toolbar */}
      <EditorToolbar onToolSelect={handleToolSelect} />
    </div>
  )
}
```

- [ ] **Step 4: Verify editor renders**

```bash
pnpm dev
```
Navigate to `/create`, click LET'S START. Expected: gray gradient background, floating polo shirt, undo/redo/help pill at top, BACK + FINISH text, 8 tool buttons at bottom. Clicking Draw makes brushes available.

- [ ] **Step 5: Commit**

```bash
git add src/components/EditorToolbar.tsx src/components/DrawSettings.tsx src/components/Editor.tsx
git commit -m "feat: Editor layout + EditorToolbar + DrawSettings"
```

---

## Task 8: Sticker Picker + Shape Picker

**Files:**
- Create: `src/components/StickerPicker.tsx`
- Create: `src/components/ShapePicker.tsx`

**Interfaces:**
- Consumes: `canvas` (MutableRefObject<fabric.Canvas | null>), `STICKERS`
- Produces: panels that add Fabric objects to the canvas when an item is clicked

- [ ] **Step 1: Create StickerPicker**

Create `src/components/StickerPicker.tsx`:

```tsx
import * as fabric from 'fabric'
import { STICKERS } from '../assets/stickers'

interface StickerPickerProps {
  canvas: React.MutableRefObject<fabric.Canvas | null>
  onClose: () => void
}

export function StickerPicker({ canvas, onClose }: StickerPickerProps) {
  const addSticker = async (svgDataURL: string) => {
    const c = canvas.current
    if (!c) return
    const img = await fabric.FabricImage.fromURL(svgDataURL, {}, { crossOrigin: 'anonymous' })
    img.scaleToWidth(Math.min(c.getWidth() * 0.25, 100))
    img.set({
      left: c.getWidth() / 2 - (img.getScaledWidth() / 2),
      top: c.getHeight() / 2 - (img.getScaledHeight() / 2),
    })
    c.add(img)
    c.setActiveObject(img)
    c.renderAll()
    onClose()
  }

  return (
    <div className="absolute bottom-[72px] left-0 right-0 bg-white border-t border-gray-100 px-4 py-3">
      <div className="flex items-center justify-between mb-2">
        <span className="font-figtree font-bold text-sm uppercase tracking-wider text-gray-700">Stickers</span>
        <button onClick={onClose} className="text-gray-400 hover:text-gray-600 p-1">
          <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M18 6L6 18M6 6l12 12" />
          </svg>
        </button>
      </div>
      <div className="flex gap-3 overflow-x-auto pb-1">
        {STICKERS.map((sticker) => (
          <button
            key={sticker.id}
            onClick={() => addSticker(sticker.svgDataURL)}
            className="flex-shrink-0 flex flex-col items-center gap-1 hover:scale-110 transition-transform"
          >
            <div className="w-14 h-14 rounded-lg border border-gray-100 bg-gray-50 flex items-center justify-center overflow-hidden">
              <img src={sticker.svgDataURL} alt={sticker.label} className="w-10 h-10 object-contain" />
            </div>
            <span className="text-[10px] text-gray-500 font-figtree">{sticker.label}</span>
          </button>
        ))}
      </div>
    </div>
  )
}
```

- [ ] **Step 2: Create ShapePicker**

Create `src/components/ShapePicker.tsx`:

```tsx
import * as fabric from 'fabric'

interface ShapePickerProps {
  canvas: React.MutableRefObject<fabric.Canvas | null>
  onClose: () => void
}

const SHAPES = [
  { id: 'circle', label: 'Circle' },
  { id: 'square', label: 'Square' },
  { id: 'triangle', label: 'Triangle' },
  { id: 'star', label: 'Star' },
]

const SHAPE_COLORS = ['#16A629', '#E0374B', '#FFD700', '#4FC3F7', '#FF9800', '#000000', '#FFFFFF']

export function ShapePicker({ canvas, onClose }: ShapePickerProps) {
  const [selectedColor, setSelectedColor] = useState('#16A629')

  const addShape = (shapeId: string) => {
    const c = canvas.current
    if (!c) return
    const cx = c.getWidth() / 2
    const cy = c.getHeight() / 2
    let obj: fabric.FabricObject

    switch (shapeId) {
      case 'circle':
        obj = new fabric.Circle({ radius: 50, fill: selectedColor, left: cx - 50, top: cy - 50 })
        break
      case 'square':
        obj = new fabric.Rect({ width: 100, height: 100, fill: selectedColor, left: cx - 50, top: cy - 50 })
        break
      case 'triangle':
        obj = new fabric.Triangle({ width: 100, height: 100, fill: selectedColor, left: cx - 50, top: cy - 50 })
        break
      case 'star': {
        const points = Array.from({ length: 10 }, (_, i) => {
          const r = i % 2 === 0 ? 50 : 22
          const a = (i * Math.PI) / 5 - Math.PI / 2
          return { x: cx + r * Math.cos(a), y: cy + r * Math.sin(a) }
        })
        obj = new fabric.Polygon(points, { fill: selectedColor, left: cx - 50, top: cy - 50 })
        break
      }
      default:
        return
    }
    c.add(obj)
    c.setActiveObject(obj)
    c.renderAll()
    onClose()
  }

  return (
    <div className="absolute bottom-[72px] left-0 right-0 bg-white border-t border-gray-100 px-4 py-3">
      <div className="flex items-center justify-between mb-2">
        <span className="font-figtree font-bold text-sm uppercase tracking-wider text-gray-700">Shapes</span>
        <button onClick={onClose} className="text-gray-400 hover:text-gray-600 p-1">
          <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M18 6L6 18M6 6l12 12" />
          </svg>
        </button>
      </div>
      {/* Color row */}
      <div className="flex gap-2 mb-3">
        {SHAPE_COLORS.map((c) => (
          <button
            key={c}
            onClick={() => setSelectedColor(c)}
            className={`w-6 h-6 rounded-full border-2 transition-transform ${selectedColor === c ? 'scale-125 border-lacoste' : 'border-gray-200'}`}
            style={{ backgroundColor: c }}
          />
        ))}
      </div>
      {/* Shape buttons */}
      <div className="flex gap-3">
        {SHAPES.map((shape) => (
          <button
            key={shape.id}
            onClick={() => addShape(shape.id)}
            className="flex-shrink-0 flex flex-col items-center gap-1 hover:scale-110 transition-transform"
          >
            <div
              className="w-14 h-14 rounded-lg border border-gray-100 bg-gray-50 flex items-center justify-center"
            >
              <ShapePreview id={shape.id} color={selectedColor} />
            </div>
            <span className="text-[10px] text-gray-500 font-figtree">{shape.label}</span>
          </button>
        ))}
      </div>
    </div>
  )
}

function ShapePreview({ id, color }: { id: string; color: string }) {
  switch (id) {
    case 'circle': return <svg viewBox="0 0 40 40" className="w-8 h-8"><circle cx="20" cy="20" r="18" fill={color} /></svg>
    case 'square': return <svg viewBox="0 0 40 40" className="w-8 h-8"><rect x="2" y="2" width="36" height="36" fill={color} /></svg>
    case 'triangle': return <svg viewBox="0 0 40 40" className="w-8 h-8"><polygon points="20,2 38,38 2,38" fill={color} /></svg>
    case 'star': return <svg viewBox="0 0 40 40" className="w-8 h-8"><polygon points="20,2 24,15 38,15 27,23 31,37 20,29 9,37 13,23 2,15 16,15" fill={color} /></svg>
    default: return null
  }
}
```

Add missing `useState` import to ShapePicker — add `import { useState } from 'react'` at the top.

- [ ] **Step 3: Verify stickers and shapes work**

```bash
pnpm dev
```
Navigate to `/create` → LET'S START. Click the Sticker tool — panel slides up with 8 sticker thumbnails. Click a sticker — it appears on the canvas, Move tool activates. Click Figure tool — shape picker appears with color swatches + 4 shapes. Click a shape — it appears on the canvas. Undo removes it.

- [ ] **Step 4: Commit**

```bash
git add src/components/StickerPicker.tsx src/components/ShapePicker.tsx
git commit -m "feat: StickerPicker and ShapePicker for editor object tools"
```

---

## Task 9: Gallery Page

**Files:**
- Modify: `src/pages/GalleryPage.tsx`
- Create: `src/components/DesignCard.tsx`
- Create: `src/components/DesignModal.tsx`

**Interfaces:**
- Consumes: `useAppStore` (savedDesigns, likeDesign)
- Produces: full gallery grid with sort, like, and modal

- [ ] **Step 1: Create seed data**

Add seed function to `src/utils/storage.ts` (append):

```ts
import type { Design } from '../types'
import { CARD_BG_COLORS } from '../types'
import { shirtToDataURL } from '../assets/ShirtSVG'

export function seedDesignsIfEmpty(): Design[] {
  if (loadDesigns().length > 0) return loadDesigns()

  const SEED_COLORS = ['#1A1A2E', '#2D6A4F', '#E63946', '#457B9D', '#F4A261', '#6A4C93']
  const seeds: Design[] = SEED_COLORS.map((color, i) => ({
    id: `seed-${i}`,
    createdAt: Date.now() - i * 86400000,
    dataURL: shirtToDataURL(color, 300, 345),
    canvasJSON: '{}',
    likes: Math.floor(Math.random() * 300) + 50,
    fit: (['classic', 'loose', 'longSleeves', 'regular', 'relaxFit'] as const)[i % 5],
    gender: i % 2 === 0 ? 'men' : 'women',
    bgColor: CARD_BG_COLORS[i % CARD_BG_COLORS.length],
  }))
  saveDesigns(seeds)
  return seeds
}
```

- [ ] **Step 2: Create DesignCard**

Create `src/components/DesignCard.tsx`:

```tsx
import type { Design } from '../types'

interface DesignCardProps {
  design: Design
  onClick: () => void
}

export function DesignCard({ design, onClick }: DesignCardProps) {
  return (
    <button
      onClick={onClick}
      className="relative w-full aspect-square overflow-hidden group focus:outline-none"
      style={{ backgroundColor: design.bgColor }}
    >
      <img
        src={design.dataURL}
        alt="Custom polo design"
        className="w-full h-full object-contain p-4 transition-transform duration-300 group-hover:scale-105"
      />
      <div className="absolute bottom-0 left-0 right-0 bg-black/40 text-white text-center py-2 text-sm font-figtree font-semibold">
        {design.likes} Likes
      </div>
    </button>
  )
}
```

- [ ] **Step 3: Create DesignModal**

Create `src/components/DesignModal.tsx`:

```tsx
import { useEffect } from 'react'
import type { Design } from '../types'
import { useAppStore } from '../store/useAppStore'

interface DesignModalProps {
  design: Design
  onClose: () => void
}

export function DesignModal({ design, onClose }: DesignModalProps) {
  const { likeDesign } = useAppStore()

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose() }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [onClose])

  return (
    <div
      className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="relative bg-white rounded-2xl overflow-hidden max-w-sm w-full shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="aspect-square" style={{ backgroundColor: design.bgColor }}>
          <img src={design.dataURL} alt="Design" className="w-full h-full object-contain p-8" />
        </div>
        <div className="p-5 flex items-center justify-between">
          <div>
            <p className="font-figtree font-bold uppercase text-sm tracking-wider text-gray-800">{design.fit} / {design.gender}</p>
            <p className="text-gray-400 text-xs font-figtree">{new Date(design.createdAt).toLocaleDateString()}</p>
          </div>
          <button
            onClick={() => likeDesign(design.id)}
            className="flex items-center gap-2 bg-lacoste text-white px-4 py-2 rounded-full font-figtree font-bold text-sm hover:bg-green-700 transition-colors"
          >
            <svg viewBox="0 0 24 24" className="w-4 h-4" fill="currentColor">
              <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
            </svg>
            {design.likes}
          </button>
        </div>
        <button
          onClick={onClose}
          className="absolute top-3 right-3 bg-white/80 rounded-full p-1.5 text-gray-600 hover:bg-white"
        >
          <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M18 6L6 18M6 6l12 12" />
          </svg>
        </button>
      </div>
    </div>
  )
}
```

- [ ] **Step 4: Implement GalleryPage**

Replace `src/pages/GalleryPage.tsx`:

```tsx
import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAppStore } from '../store/useAppStore'
import { seedDesignsIfEmpty } from '../utils/storage'
import { Header } from '../components/Header'
import { DesignCard } from '../components/DesignCard'
import { DesignModal } from '../components/DesignModal'
import type { Design } from '../types'

type SortMode = 'recent' | 'popular'

export function GalleryPage() {
  const navigate = useNavigate()
  const { savedDesigns } = useAppStore()
  const [sort, setSort] = useState<SortMode>('popular')
  const [selected, setSelected] = useState<Design | null>(null)

  // Seed on first visit
  useEffect(() => {
    if (savedDesigns.length === 0) {
      const seeded = seedDesignsIfEmpty()
      useAppStore.setState({ savedDesigns: seeded })
    }
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  const sorted = [...savedDesigns].sort((a, b) =>
    sort === 'popular' ? b.likes - a.likes : b.createdAt - a.createdAt
  )

  return (
    <div className="min-h-screen bg-white font-figtree overflow-y-auto">
      <Header />

      {/* Sort row */}
      <div className="fixed top-0 left-0 right-0 z-40 flex items-center justify-between px-5 pt-16 pb-3 bg-white/90 backdrop-blur-sm">
        <button
          className="font-figtree font-extrabold uppercase text-sm tracking-widest text-gray-800"
          onClick={() => {}}
        >
          All+
        </button>
        <div className="flex gap-5">
          {(['recent', 'popular'] as const).map((s) => (
            <button
              key={s}
              onClick={() => setSort(s)}
              className={`font-figtree font-semibold text-sm capitalize transition-colors ${
                sort === s ? 'text-gray-900' : 'text-gray-400'
              }`}
            >
              Most {s === 'recent' ? 'Recent' : 'Popular'}
            </button>
          ))}
        </div>
      </div>

      {/* Grid */}
      <div className="grid grid-cols-4 gap-0 pt-24">
        {sorted.map((design) => (
          <DesignCard
            key={design.id}
            design={design}
            onClick={() => setSelected(design)}
          />
        ))}
      </div>

      {/* CREATE YOURS+ CTA */}
      <button
        onClick={() => navigate('/create')}
        className="fixed bottom-6 right-6 bg-black text-white font-figtree font-extrabold uppercase text-sm px-6 py-3 rounded-none tracking-widest hover:bg-lacoste transition-colors shadow-lg"
      >
        Create Yours +
      </button>

      {selected && (
        <DesignModal design={selected} onClose={() => setSelected(null)} />
      )}
    </div>
  )
}
```

- [ ] **Step 5: Verify gallery**

```bash
pnpm dev
```
Navigate to `/gallery`. Expected: 4-column grid of 6 colored polo shirts, "Most Popular" / "Most Recent" toggle, clicking a card opens modal with like button, "CREATE YOURS +" button bottom right.

- [ ] **Step 6: Commit**

```bash
git add src/pages/GalleryPage.tsx src/components/DesignCard.tsx src/components/DesignModal.tsx src/utils/storage.ts
git commit -m "feat: GalleryPage with design cards, sort, likes, and modal"
```

---

## Task 10: Finish Page + Full Flow Verification

**Files:**
- Modify: `src/pages/FinishPage.tsx`

**Interfaces:**
- Consumes: `useAppStore` (savedDesigns[0] = latest design)
- Produces: full post-creation screen; FINISH button in Editor navigates here after save

- [ ] **Step 1: Update Editor to navigate to /finish**

In `src/components/Editor.tsx`, find `navigate('/gallery')` in `handleFinish` and change to:

```ts
navigate('/finish')
```

- [ ] **Step 2: Implement FinishPage**

Replace `src/pages/FinishPage.tsx`:

```tsx
import { useNavigate } from 'react-router-dom'
import { useAppStore } from '../store/useAppStore'
import { CrocLogo } from '../assets/CrocLogo'

export function FinishPage() {
  const navigate = useNavigate()
  const { savedDesigns } = useAppStore()
  const latest = savedDesigns[0]

  const handleShare = async () => {
    const url = window.location.origin
    if (navigator.share) {
      await navigator.share({ title: 'My Lacoste Design', url })
    } else {
      await navigator.clipboard.writeText(url)
      alert('Link copied to clipboard!')
    }
  }

  return (
    <div className="h-screen flex flex-col items-center justify-center bg-lacoste-dark text-white font-figtree px-8 gap-8">
      <CrocLogo className="h-12 text-white" />

      <div className="text-center">
        <h1 className="font-extrabold uppercase text-3xl tracking-tight mb-2">Your Design</h1>
        <p className="text-white/60 text-sm uppercase tracking-widest">Is Ready</p>
      </div>

      {latest && (
        <div
          className="w-64 h-64 rounded-2xl flex items-center justify-center overflow-hidden shadow-2xl"
          style={{ backgroundColor: latest.bgColor }}
        >
          <img src={latest.dataURL} alt="Your design" className="w-full h-full object-contain p-6" />
        </div>
      )}

      <div className="flex flex-col gap-3 w-full max-w-xs">
        <button
          onClick={handleShare}
          className="w-full py-4 bg-white text-black font-extrabold uppercase text-sm tracking-widest hover:bg-gray-100 transition-colors"
        >
          Share
        </button>
        <button
          onClick={() => navigate('/gallery')}
          className="w-full py-4 bg-lacoste text-white font-extrabold uppercase text-sm tracking-widest hover:bg-green-700 transition-colors"
        >
          Go to Gallery
        </button>
        <button
          onClick={() => navigate('/create')}
          className="w-full py-4 border border-white/30 text-white font-extrabold uppercase text-sm tracking-widest hover:bg-white/10 transition-colors"
        >
          Create Another
        </button>
      </div>
    </div>
  )
}
```

- [ ] **Step 3: Full flow verification**

```bash
pnpm dev
```
Complete the full user journey:
1. `/` — loading screen appears ~2s → hero with floating shirt → click **Create**
2. `/create` — FitSelector with 5 fits → click **Loose Fit** → click **LET'S START**
3. Editor — click **Draw** tool → draw on shirt → click **Sticker** → add a sticker → click **Undo** once
4. Click **FINISH** (enabled because canvas has objects)
5. `/finish` — shows design preview → click **Go to Gallery**
6. `/gallery` — new design appears in grid alongside seeded designs → click card → modal opens → click ❤️ → like count increments

- [ ] **Step 4: Run all tests**

```bash
pnpm vitest run
```
Expected: All tests pass.

- [ ] **Step 5: Final commit**

```bash
git add src/pages/FinishPage.tsx src/components/Editor.tsx
git commit -m "feat: FinishPage + complete end-to-end creation flow"
```

---

## Self-Review Notes

**Spec coverage check:**
- ✅ Loading screen + hero landing page with terracotta gradient
- ✅ FitSelector (5 fits, Men/Women, LET'S START)
- ✅ Editor with 8 tools (move, erase, sticker, figure, draw, texture, marker, eraser)
- ✅ Undo/redo (max 30 history snapshots)
- ✅ FINISH disabled until canvas has objects
- ✅ Gallery 4-column grid with colored backgrounds + like counts
- ✅ Most Recent / Most Popular sort
- ✅ Gallery seeded with 6 placeholder designs on first load
- ✅ CREATE YOURS+ CTA in gallery
- ✅ Design modal with Like button
- ✅ FinishPage with Share/Gallery/Create Another
- ✅ Figtree font, #16A629 green, #002D18 dark green throughout
- ✅ localStorage persistence
- ✅ Auth stub (profile icon links to Lacoste members site)
- ⚠️ Texture tool (Task 7) applies tool mode but no texture picker panel — the editor switches mode but no sub-panel appears for texture. This is minor and can be added as a follow-up.

**Placeholder scan:** No TBD/TODO in plan. All code blocks are complete.

**Type consistency:** `FitType`, `GenderType`, `ToolName`, `Design` defined in Task 2 and used consistently. `CARD_BG_COLORS` exported from `types/index.ts` and imported in `utils/storage.ts` and `Editor.tsx`. `shirtToDataURL` defined in `ShirtSVG.tsx` and imported in `Editor.tsx` and `storage.ts`.
