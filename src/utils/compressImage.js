/**
 * Client-side image compression using the Canvas API.
 *
 * - Resizes to maxSide (longest edge) if the image exceeds it
 * - JPEG / WebP → re-encoded as JPEG at the given quality
 * - PNG with transparency → kept as PNG (resize only)
 * - PNG without transparency → converted to JPEG (much smaller)
 * - GIF / SVG / non-image files → returned unchanged
 * - If the compressed result is larger than the original, the original is returned
 */

const COMPRESSIBLE = /^image\/(jpeg|png|webp)$/

/** Sample up to 200×200 pixels to detect alpha channel */
function hasAlpha(ctx, w, h) {
  const sw = Math.min(w, 200)
  const sh = Math.min(h, 200)
  const { data } = ctx.getImageData(0, 0, sw, sh)
  for (let i = 3; i < data.length; i += 4) {
    if (data[i] < 255) return true
  }
  return false
}

/**
 * @param {File} file
 * @param {{ maxSide?: number, quality?: number }} options
 * @returns {Promise<{ file: File, originalSize: number, compressedSize: number, saved: boolean }>}
 */
export function compressImage(file, { maxSide = 1920, quality = 0.82 } = {}) {
  if (!COMPRESSIBLE.test(file.type)) {
    return Promise.resolve({
      file,
      originalSize: file.size,
      compressedSize: file.size,
      saved: false,
    })
  }

  return new Promise((resolve) => {
    const objectUrl = URL.createObjectURL(file)
    const img = new Image()

    const fallback = () =>
      resolve({ file, originalSize: file.size, compressedSize: file.size, saved: false })

    img.onerror = () => { URL.revokeObjectURL(objectUrl); fallback() }

    img.onload = () => {
      URL.revokeObjectURL(objectUrl)

      // Scale down to fit within maxSide × maxSide, preserving aspect ratio
      let w = img.naturalWidth
      let h = img.naturalHeight
      if (w > maxSide || h > maxSide) {
        const ratio = Math.min(maxSide / w, maxSide / h)
        w = Math.round(w * ratio)
        h = Math.round(h * ratio)
      }

      const canvas = document.createElement('canvas')
      canvas.width = w
      canvas.height = h
      const ctx = canvas.getContext('2d')
      ctx.drawImage(img, 0, 0, w, h)

      // PNG with real transparency must stay as PNG; everything else → JPEG
      const keepPng = file.type === 'image/png' && hasAlpha(ctx, w, h)
      const outputType = keepPng ? 'image/png' : 'image/jpeg'

      canvas.toBlob(
        (blob) => {
          if (!blob) { fallback(); return }

          if (blob.size >= file.size) {
            // Compression made it larger (e.g. tiny JPEG already well-compressed)
            fallback()
            return
          }

          const ext = outputType === 'image/jpeg' ? 'jpg' : 'png'
          const name = file.name.replace(/\.[^.]+$/, `.${ext}`)
          resolve({
            file: new File([blob], name, { type: outputType }),
            originalSize: file.size,
            compressedSize: blob.size,
            saved: true,
          })
        },
        outputType,
        keepPng ? undefined : quality,
      )
    }

    img.src = objectUrl
  })
}
