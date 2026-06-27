import type { Design } from '../types'

interface DesignCardProps {
  design: Design
  onClick: () => void
}

export function DesignCard({ design, onClick }: DesignCardProps) {
  return (
    <button
      onClick={onClick}
      className="relative w-full aspect-square overflow-hidden group focus:outline-none"
      style={{ backgroundColor: design.bgColor }}
    >
      <img
        src={design.dataURL}
        alt="Custom polo design"
        className="w-full h-full object-contain p-4 transition-transform duration-300 group-hover:scale-105"
      />
      <div className="absolute bottom-0 left-0 right-0 bg-black/40 text-white text-center py-2 text-sm font-figtree font-semibold">
        {design.likes} Likes
      </div>
    </button>
  )
}
