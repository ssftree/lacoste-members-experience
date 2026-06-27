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
