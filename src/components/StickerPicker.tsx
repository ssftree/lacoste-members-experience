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
