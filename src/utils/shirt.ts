/**
 * Photoreal polo shirt asset + color tinting.
 *
 * The base asset (`polo-white.png`) is a transparent cutout of the official
 * Lacoste 3D-rendered white polo. Any color is produced by multiply-blending the
 * tint over the white polo and restoring the original alpha — this preserves the
 * fabric shading/folds and keeps the embroidered crocodile visible.
 */

export const POLO_WHITE_SRC = '/shirt/polo-white.png'
/** Intrinsic aspect ratio of the polo asset (835 × 905). */
export const POLO_ASPECT = '835 / 905'

const tintCache = new Map<string, string>()

function isWhite(color: string): boolean {
  const c = color.replace(/\s/g, '').toUpperCase()
  return c === '#FFFFFF' || c === '#FFF' || c === 'WHITE'
}

/**
 * Returns an image source for the polo tinted to `color`.
 * White returns the original PNG path; other colors resolve to a cached PNG data URL.
 */
export function tintedPolo(color: string): Promise<string> {
  if (isWhite(color)) return Promise.resolve(POLO_WHITE_SRC)

  const key = color.toUpperCase()
  const cached = tintCache.get(key)
  if (cached) return Promise.resolve(cached)

  return new Promise((resolve) => {
    const img = new Image()
    img.onload = () => {
      const cv = document.createElement('canvas')
      cv.width = img.naturalWidth
      cv.height = img.naturalHeight
      const ctx = cv.getContext('2d')
      if (!ctx) {
        resolve(POLO_WHITE_SRC)
        return
      }
      ctx.drawImage(img, 0, 0)
      // Multiply the tint onto the shaded white fabric.
      ctx.globalCompositeOperation = 'multiply'
      ctx.fillStyle = color
      ctx.fillRect(0, 0, cv.width, cv.height)
      // Clip back to the shirt silhouette so the transparent areas stay transparent.
      ctx.globalCompositeOperation = 'destination-in'
      ctx.drawImage(img, 0, 0)
      const url = cv.toDataURL('image/png')
      tintCache.set(key, url)
      resolve(url)
    }
    img.onerror = () => resolve(POLO_WHITE_SRC)
    img.src = POLO_WHITE_SRC
  })
}
