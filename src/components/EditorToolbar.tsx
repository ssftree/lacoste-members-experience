import { useAppStore } from '../store/useAppStore'
import type { ToolName } from '../types'

interface Tool {
  id: ToolName
  label: string
  icon: React.ReactNode
}

function MoveIcon() {
  return (
    <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M12 2 L12 22 M2 12 L22 12 M12 2 L9 5 M12 2 L15 5 M12 22 L9 19 M12 22 L15 19 M2 12 L5 9 M2 12 L5 15 M22 12 L19 9 M22 12 L19 15" />
    </svg>
  )
}
function EraseObjIcon() {
  return (
    <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6" />
    </svg>
  )
}
function StickerIcon() {
  return (
    <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth="2">
      <circle cx="12" cy="12" r="9" />
      <path d="M9 9l6 6M15 9l-6 6" />
    </svg>
  )
}
function FigureIcon() {
  return (
    <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth="2">
      <rect x="3" y="3" width="7" height="7" /><circle cx="17" cy="7" r="4" /><polygon points="12,21 3,21 7.5,14" />
    </svg>
  )
}
function DrawIcon() {
  return (
    <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M12 19l7-7 3 3-7 7-3-3z" /><path d="M18 13l-1.5-7.5L2 2l3.5 14.5L13 18l5-5z" /><circle cx="12" cy="12" r="1" fill="currentColor" />
    </svg>
  )
}
function TextureIcon() {
  return (
    <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth="2">
      <line x1="4" y1="6" x2="20" y2="6" strokeDasharray="2 2" />
      <line x1="4" y1="10" x2="20" y2="10" strokeDasharray="2 2" />
      <line x1="4" y1="14" x2="20" y2="14" strokeDasharray="2 2" />
      <line x1="4" y1="18" x2="20" y2="18" strokeDasharray="2 2" />
    </svg>
  )
}
function MarkerIcon() {
  return (
    <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M6 18L18 6M7 6a1 1 0 011-1h2a1 1 0 011 1v2a1 1 0 01-1 1H8a1 1 0 01-1-1V6zM5 19l1-1" />
    </svg>
  )
}
function PixelEraserIcon() {
  return (
    <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M20 20H7L3 16l9-9 8 8-3 3M6 17l3-3" />
    </svg>
  )
}

const TOOLS: Tool[] = [
  { id: 'move', label: 'Move', icon: <MoveIcon /> },
  { id: 'erase', label: 'Erase', icon: <EraseObjIcon /> },
  { id: 'sticker', label: 'Sticker', icon: <StickerIcon /> },
  { id: 'figure', label: 'Figure', icon: <FigureIcon /> },
  { id: 'draw', label: 'Draw', icon: <DrawIcon /> },
  { id: 'texture', label: 'Texture', icon: <TextureIcon /> },
  { id: 'marker', label: 'Marker', icon: <MarkerIcon /> },
  { id: 'eraser', label: 'Eraser', icon: <PixelEraserIcon /> },
]

interface EditorToolbarProps {
  onToolSelect: (tool: ToolName) => void
}

export function EditorToolbar({ onToolSelect }: EditorToolbarProps) {
  const { activeTool } = useAppStore()

  return (
    <div
      className="flex items-center justify-center gap-1 bg-white border-t border-gray-100 px-3 py-2"
      role="toolbar"
      aria-label="Editor Toolbar"
    >
      {TOOLS.map((tool) => (
        <button
          key={tool.id}
          onClick={() => onToolSelect(tool.id)}
          aria-label={tool.label}
          className={`relative flex flex-col items-center p-2.5 rounded-lg transition-all ${
            activeTool === tool.id
              ? 'text-lacoste'
              : 'text-gray-500 hover:text-gray-700'
          }`}
        >
          {tool.icon}
          {activeTool === tool.id && (
            <span className="absolute bottom-0 left-1/2 -translate-x-1/2 w-3/4 h-0.5 bg-lacoste rounded-full" />
          )}
        </button>
      ))}
    </div>
  )
}
