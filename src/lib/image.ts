// Lesson images are resized and re-encoded in the browser before upload
// (TASK-029): phone photos are often 4000 px / 3–5 MB, the app shows them
// about 1000 px wide.

export const IMAGE_MAX_EDGE = 1600
export const IMAGE_QUALITY = 0.8

/** Size that fits in `maxEdge` × `maxEdge`, keeping the ratio; never upscales. */
export function fitSize(width: number, height: number, maxEdge = IMAGE_MAX_EDGE) {
  const scale = Math.min(1, maxEdge / Math.max(width, height))
  return { width: Math.round(width * scale), height: Math.round(height * scale) }
}

const baseName = (name: string) => name.replace(/\.[^.]+$/, '') || 'image'

function toBlob(canvas: HTMLCanvasElement, type: string, quality: number): Promise<Blob | null> {
  return new Promise((resolve) => canvas.toBlob(resolve, type, quality))
}

export interface CompressedImage {
  file: File
  /** Size of the original picture. */
  width: number
  height: number
}

/** TASK-056: size by where the picture is shown (user 2026-12-03: light enough to load fast). */
export interface CompressOptions {
  /** Longest edge in px (default IMAGE_MAX_EDGE). */
  maxEdge?: number
  /** WebP / JPEG quality 0–1 (default IMAGE_QUALITY). */
  quality?: number
  /** Crop the centre square first (avatars). */
  square?: boolean
}

/** Centre square of a width × height picture: [x, y, side]. */
export function centreSquare(width: number, height: number) {
  const side = Math.min(width, height)
  return [Math.round((width - side) / 2), Math.round((height - side) / 2), side] as const
}

/**
 * Resized to maxEdge and encoded as WebP (JPEG where the browser cannot
 * encode WebP). Keeps the original when that would be smaller and needs no
 * resize or crop.
 */
export async function compressImage(file: Blob & { name?: string }, opts: CompressOptions = {}): Promise<CompressedImage> {
  const { maxEdge = IMAGE_MAX_EDGE, quality = IMAGE_QUALITY, square = false } = opts
  const name = file.name ?? 'image'
  const original = file instanceof File ? file : new File([file], name, { type: file.type })
  const bitmap = await createImageBitmap(file)
  const { width, height } = bitmap
  try {
    const [sx, sy, side] = square ? centreSquare(width, height) : [0, 0, 0]
    const srcW = square ? side : width
    const srcH = square ? side : height
    const size = fitSize(srcW, srcH, maxEdge)
    const canvas = document.createElement('canvas')
    canvas.width = size.width
    canvas.height = size.height
    const ctx = canvas.getContext('2d')
    if (!ctx) return { file: original, width, height }
    ctx.imageSmoothingQuality = 'high'
    ctx.drawImage(bitmap, sx, sy, srcW, srcH, 0, 0, size.width, size.height)

    let blob = await toBlob(canvas, 'image/webp', quality)
    if (!blob || blob.type !== 'image/webp') blob = await toBlob(canvas, 'image/jpeg', quality)
    const untouched = size.width === width && size.height === height
    if (!blob || (blob.size >= file.size && untouched)) return { file: original, width, height }

    const ext = blob.type === 'image/webp' ? 'webp' : 'jpg'
    return { file: new File([blob], `${baseName(name)}.${ext}`, { type: blob.type }), width, height }
  } finally {
    bitmap.close()
  }
}
