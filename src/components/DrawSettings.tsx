interface DrawSettingsProps {
  color: string
  size: number
  onColorChange: (color: string) => void
  onSizeChange: (size: number) => void
}

const PRESET_COLORS = [
  '#000000', '#FFFFFF', '#16A629', '#E0374B', '#FFD700',
  '#4FC3F7', '#FF9800', '#9C27B0', '#795548', '#607D8B',
]

export function DrawSettings({ color, size, onColorChange, onSizeChange }: DrawSettingsProps) {
  return (
    <div className="absolute bottom-[72px] left-0 right-0 bg-white border-t border-gray-100 px-4 py-3 flex items-center gap-4">
      {/* Color swatches */}
      <div className="flex gap-2 overflow-x-auto flex-1">
        {PRESET_COLORS.map((c) => (
          <button
            key={c}
            onClick={() => onColorChange(c)}
            className={`w-7 h-7 rounded-full border-2 flex-shrink-0 transition-transform ${
              color === c ? 'scale-125 border-lacoste' : 'border-gray-200'
            }`}
            style={{ backgroundColor: c }}
            aria-label={c}
          />
        ))}
      </div>
      {/* Size slider */}
      <div className="flex items-center gap-2 flex-shrink-0">
        <div className="w-2 h-2 rounded-full bg-gray-400" />
        <input
          type="range"
          min={1}
          max={30}
          value={size}
          onChange={(e) => onSizeChange(Number(e.target.value))}
          className="w-20 accent-lacoste"
        />
        <div className="w-4 h-4 rounded-full bg-gray-600" />
      </div>
    </div>
  )
}
