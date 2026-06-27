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
