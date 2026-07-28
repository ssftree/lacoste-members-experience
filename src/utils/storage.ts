import type { Design } from '../types'
import { CARD_BG_COLORS } from '../types'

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

export function seedDesignsIfEmpty(): Design[] {
  if (loadDesigns().length > 0) return loadDesigns()

  // Pre-rendered photoreal polos tinted to 6 colors (see public/shirt/seeds/).
  const SEED_COLORS = ['#1A1A2E', '#2D6A4F', '#E63946', '#457B9D', '#F4A261', '#6A4C93']
  const seeds: Design[] = SEED_COLORS.map((_color, i) => ({
    id: `seed-${i}`,
    createdAt: Date.now() - i * 86400000,
    dataURL: `/shirt/seeds/seed-${i}.png`,
    canvasJSON: '{}',
    likes: Math.floor(Math.random() * 300) + 50,
    fit: (['classic', 'loose', 'longSleeves', 'regular', 'relaxFit'] as const)[i % 5],
    gender: i % 2 === 0 ? 'men' : 'women',
    bgColor: CARD_BG_COLORS[i % CARD_BG_COLORS.length],
  }))
  saveDesigns(seeds)
  return seeds
}
