/**
 * The live site's Sanity project, and URLs for its assets.
 *
 * Content is fetched at build time by scripts/fetch-sanity.mjs, never from the
 * browser, so nothing here makes a request. Assets are linked rather than
 * copied: the images are resized and converted by Sanity's image pipeline,
 * behind the same media host saasproperties.com uses.
 */

// Keep in step with scripts/fetch-sanity.mjs.
const PROJECT_ID = 'w2rp7oel'
const DATASET = 'production'
const MEDIA_HOST = 'https://media.saasproperties.com'

/** An image as the fetch script saves it: the asset ref and its alt text. */
export interface SanityImage {
  ref: string
  alt: string | null
}

/**
 * An image asset ref is `image-<id>-<width>x<height>-<ext>`, so the URL can be
 * built from the ref alone, without asking Sanity.
 */
const IMAGE_REF = /^image-([a-zA-Z0-9]+)-(\d+x\d+)-([a-z0-9]+)$/
const FILE_REF = /^file-([a-zA-Z0-9]+)-([a-z0-9]+)$/

/**
 * URL for an image, as WebP.
 *
 * `width` is the widest it will be drawn, in device pixels. fit=max means an
 * image smaller than that is sent at its own size, never enlarged.
 */
export function imageUrl(ref: string, { width, quality = 80 }: { width?: number; quality?: number } = {}): string {
  const match = IMAGE_REF.exec(ref)
  if (!match) throw new Error(`imageUrl: not an image asset ref: ${ref}`)
  const [, id, size, ext] = match
  const params = new URLSearchParams({ fm: 'webp', q: String(quality), fit: 'max' })
  if (width) params.set('w', String(width))
  return `${MEDIA_HOST}/images/${PROJECT_ID}/${DATASET}/${id}-${size}.${ext}?${params}`
}

/** URL for an uploaded file: a video, a PDF. Served as uploaded. */
export function fileUrl(ref: string): string {
  const match = FILE_REF.exec(ref)
  if (!match) throw new Error(`fileUrl: not a file asset ref: ${ref}`)
  const [, id, ext] = match
  return `${MEDIA_HOST}/files/${PROJECT_ID}/${DATASET}/${id}.${ext}`
}
