import type { MutableRefObject } from 'react'
import type * as fabric from 'fabric'

interface ShapePickerProps {
  canvas: MutableRefObject<fabric.Canvas | null>
  onClose: () => void
}

export function ShapePicker(_props: ShapePickerProps) {
  return null
}
