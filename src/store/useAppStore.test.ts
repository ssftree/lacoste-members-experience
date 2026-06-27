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
