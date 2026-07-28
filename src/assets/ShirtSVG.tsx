import { useState, useEffect } from 'react'
import { POLO_WHITE_SRC, tintedPolo } from '../utils/shirt'

interface ShirtSVGProps {
  color?: string
  className?: string
  id?: string
}

/**
 * Renders the photoreal Lacoste polo, tinted to `color`.
 * Kept under the original name/props so existing call sites are unchanged.
 */
export function ShirtSVG({ color = '#FFFFFF', className, id }: ShirtSVGProps) {
  const [src, setSrc] = useState(POLO_WHITE_SRC)

  useEffect(() => {
    let active = true
    tintedPolo(color).then((s) => {
      if (active) setSrc(s)
    })
    return () => {
      active = false
    }
  }, [color])

  return (
    <img
      id={id}
      src={src}
      alt="Lacoste polo shirt"
      draggable={false}
      className={`object-contain select-none ${className ?? ''}`}
    />
  )
}
