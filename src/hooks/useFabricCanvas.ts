import { useEffect, useRef, useState } from 'react'
import * as fabric from 'fabric'

interface UseFabricCanvasOptions {
  width: number
  height: number
}

export function useFabricCanvas(
  canvasElRef: React.RefObject<HTMLCanvasElement | null>,
  { width, height }: UseFabricCanvasOptions,
) {
  const fabricRef = useRef<fabric.Canvas | null>(null)
  const [isReady, setIsReady] = useState(false)

  useEffect(() => {
    if (!canvasElRef.current) return

    const canvas = new fabric.Canvas(canvasElRef.current, {
      width,
      height,
      backgroundColor: undefined,
      selection: true,
      preserveObjectStacking: true,
    })

    // Transparent background so shirt image shows through
    canvas.backgroundImage = undefined

    fabricRef.current = canvas
    setIsReady(true)

    return () => {
      canvas.dispose()
      fabricRef.current = null
      setIsReady(false)
    }
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  // Resize canvas when dimensions change
  useEffect(() => {
    const canvas = fabricRef.current
    if (!canvas) return
    canvas.setWidth(width)
    canvas.setHeight(height)
    canvas.renderAll()
  }, [width, height])

  return { canvas: fabricRef, isReady }
}
