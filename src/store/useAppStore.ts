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
