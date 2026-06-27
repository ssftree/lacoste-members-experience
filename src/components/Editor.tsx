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
import type { ToolName, Design } from '../types'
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
        c.selection = false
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
      case 'texture':
        c.isDrawingMode = true
        c.freeDrawingBrush = new fabric.PencilBrush(c)
        c.freeDrawingBrush.color = 'rgba(0,0,0,0.15)'
        c.freeDrawingBrush.width = 20
        break
      case 'eraser':
        c.isDrawingMode = true
        c.freeDrawingBrush = new fabric.PencilBrush(c)
        c.freeDrawingBrush.color = '#FFFFFF'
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
    navigate('/finish')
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
      {(activeTool === 'draw' || activeTool === 'marker' || activeTool === 'texture') && (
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
