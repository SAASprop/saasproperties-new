/** Rich text as kept by the Sanity fetch, and helpers that need no React. */

/** The Portable Text the Sanity fetch keeps (scripts/sanity-site.mjs). */
export type RichBlock =
  | {
      _type: 'block'
      _key: string
      style: string
      listItem?: string
      level?: number
      markDefs: { _key: string; _type: string; href: string }[]
      children: { text: string; marks: string[] }[]
    }
  | { _type: 'image'; _key: string; ref: string; alt: string }

export type TextBlock = Extract<RichBlock, { _type: 'block' }>

/** "Our Mission" → "our-mission": an id for a heading, so it can be linked to. */
export const headingId = (block: TextBlock) =>
  block.children
    .map((c) => c.text)
    .join('')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')
