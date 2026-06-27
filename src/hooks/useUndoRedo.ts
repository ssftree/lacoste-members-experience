import { useCallback, useEffect, useRef } from 'react'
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
