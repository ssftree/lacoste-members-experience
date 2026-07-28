import { describe, it, expect, beforeEach } from 'vitest'
import { loadDesigns, saveDesigns, seedDesignsIfEmpty } from './storage'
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

describe('seedDesignsIfEmpty', () => {
  beforeEach(() => localStorage.clear())

  it('returns 6 seed designs when storage is empty', () => {
    const result = seedDesignsIfEmpty()
    expect(result).toHaveLength(6)
  })

  it('seeds have valid Design shape', () => {
    const result = seedDesignsIfEmpty()
    result.forEach((d) => {
      expect(d.id).toMatch(/^seed-\d$/)
      expect(typeof d.createdAt).toBe('number')
      expect(d.dataURL).toMatch(/^\/shirt\/seeds\/seed-\d\.png$/)
      expect(d.canvasJSON).toBe('{}')
      expect(d.likes).toBeGreaterThanOrEqual(50)
      expect(d.likes).toBeLessThanOrEqual(350)
    })
  })

  it('does not overwrite existing designs', () => {
    saveDesigns([mockDesign])
    const result = seedDesignsIfEmpty()
    expect(result).toHaveLength(1)
    expect(result[0].id).toBe('test-1')
  })

  it('persists seeds to localStorage', () => {
    seedDesignsIfEmpty()
    expect(loadDesigns()).toHaveLength(6)
  })
})
