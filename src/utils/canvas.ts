/**
 * Composites a shirt base image and a transparent canvas PNG into one data URL.
 * Used when saving a design: the canvas toDataURL() is transparent where unpainted,
 * and the shirt image sits behind it visually — we merge them for storage.
 */
export async function compositeShirtImage(
  shirtDataURL: string,
  canvasDataURL: string,
  width: number,
  height: number,
): Promise<string> {
  return new Promise((resolve) => {
    const offscreen = document.createElement('canvas')
    offscreen.width = width
    offscreen.height = height
    const ctx = offscreen.getContext('2d')!

    const shirt = new Image()
    shirt.onload = () => {
      ctx.drawImage(shirt, 0, 0, width, height)
      const overlay = new Image()
      overlay.onload = () => {
        ctx.drawImage(overlay, 0, 0, width, height)
        resolve(offscreen.toDataURL('image/png'))
      }
      overlay.src = canvasDataURL
    }
    shirt.src = shirtDataURL
  })
}
