import { useState } from 'react'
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
