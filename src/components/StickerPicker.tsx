import type { MutableRefObject } from 'react'
import type * as fabric from 'fabric'

interface StickerPickerProps {
  canvas: MutableRefObject<fabric.Canvas | null>
  onClose: () => void
}

export function StickerPicker(_props: StickerPickerProps) {
  return null
}
