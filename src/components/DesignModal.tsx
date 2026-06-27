import { useEffect } from 'react'
import type { Design } from '../types'
import { useAppStore } from '../store/useAppStore'

interface DesignModalProps {
  design: Design
  onClose: () => void
}

export function DesignModal({ design, onClose }: DesignModalProps) {
  const { likeDesign } = useAppStore()

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose() }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [onClose])

  return (
    <div
      className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="relative bg-white rounded-2xl overflow-hidden max-w-sm w-full shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="aspect-square" style={{ backgroundColor: design.bgColor }}>
          <img src={design.dataURL} alt="Design" className="w-full h-full object-contain p-8" />
        </div>
        <div className="p-5 flex items-center justify-between">
          <div>
            <p className="font-figtree font-bold uppercase text-sm tracking-wider text-gray-800">{design.fit} / {design.gender}</p>
            <p className="text-gray-400 text-xs font-figtree">{new Date(design.createdAt).toLocaleDateString()}</p>
          </div>
          <button
            onClick={() => likeDesign(design.id)}
            className="flex items-center gap-2 bg-lacoste text-white px-4 py-2 rounded-full font-figtree font-bold text-sm hover:bg-green-700 transition-colors"
          >
            <svg viewBox="0 0 24 24" className="w-4 h-4" fill="currentColor">
              <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
            </svg>
            {design.likes}
          </button>
        </div>
        <button
          onClick={onClose}
          className="absolute top-3 right-3 bg-white/80 rounded-full p-1.5 text-gray-600 hover:bg-white"
        >
          <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M18 6L6 18M6 6l12 12" />
          </svg>
        </button>
      </div>
    </div>
  )
}
