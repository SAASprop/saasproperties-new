import type { ReactNode } from 'react'
import { imageUrl } from '../../lib/cms/sanity'
import { legacyPathFor } from '../../lib/routes'
import { Link } from '../Link'
import { splitMarkers } from '../../lib/stega'
import { headingId, type RichBlock, type TextBlock } from './blocks'
import './rich-text.css'

/**
 * A link out of the live site's content. One to the live site itself is made a
 * link within this site, with its /en prefix dropped, so moving the content
 * across does not leave it pointing at addresses that redirect.
 */
function linkTarget(href: string): string {
  try {
    const url = new URL(href, 'https://saasproperties.com')
    if (/(^|\.)saasproperties\.com$/.test(url.hostname) && url.hostname !== 'media.saasproperties.com') {
      return (legacyPathFor(url.pathname) ?? url.pathname) + url.search + url.hash
    }
  } catch {
    // Not a URL: a mailto: or tel: still works as written.
  }
  return href
}

/** Email addresses in plain text, made links. */
function withEmails(text: string): ReactNode {
  const parts = text.split(/([\w.+-]+@[\w-]+\.[\w.]+\w)/g)
  return parts.length === 1
    ? text
    : parts.map((part, i) => (i % 2 === 1 ? <a key={i} href={`mailto:${part}`}>{part}</a> : part))
}

/**
 * Much of the live site's copy is a single block typed like a plain-text
 * email: a blank line between paragraphs, "- " before each item of a list, a
 * single line break where an address goes onto its next line. Split into real
 * paragraphs and list items, so it reads as it was written.
 */
function expandBreaks(blocks: readonly RichBlock[]): RichBlock[] {
  return blocks.flatMap((block): RichBlock[] => {
    if (block._type !== 'block' || block.listItem || !block.children.some((c) => c.text.includes('\n'))) {
      return [block]
    }
    // The block's spans, cut into lines, each part keeping its marks.
    const lines: TextBlock['children'][] = [[]]
    for (const child of block.children) {
      // Visual editing's markers ride at the end of the span; keep them on its
      // last line with text, not a line of their own.
      const { text, markers } = splitMarkers(child.text)
      const parts = text.split('\n')
      let last = parts.length - 1
      while (last > 0 && !parts[last]) last--
      parts[last] += markers
      parts.forEach((part, i) => {
        if (i > 0) lines.push([])
        if (part) lines[lines.length - 1].push({ ...child, text: part })
      })
    }
    const out: RichBlock[] = []
    let paragraph: TextBlock['children'] = []
    const flush = () => {
      if (paragraph.length) out.push({ ...block, _key: `${block._key}-${out.length}`, children: paragraph })
      paragraph = []
    }
    for (const line of lines) {
      const text = line.map((c) => c.text).join('')
      if (!text.trim()) {
        flush()
      } else if (/^\s*[-•]\s+/.test(text)) {
        flush()
        const [first, ...rest] = line
        out.push({
          ...block,
          _key: `${block._key}-${out.length}`,
          listItem: 'bullet',
          level: 1,
          children: [{ ...first, text: first.text.replace(/^\s*[-•]\s+/, '') }, ...rest],
        })
      } else {
        if (paragraph.length) paragraph.push({ text: '\n', marks: [] })
        paragraph.push(...line)
      }
    }
    flush()
    return out
  })
}

function spans(block: TextBlock): ReactNode[] {
  return block.children.map((child, i) => {
    if (child.text === '\n') return <br key={i} />
    let node: ReactNode = child.marks.length ? child.text : withEmails(child.text)
    for (const mark of child.marks) {
      if (mark === 'strong') node = <strong>{node}</strong>
      else if (mark === 'em') node = <em>{node}</em>
      else if (mark === 'underline') node = <u>{node}</u>
      else {
        const def = block.markDefs.find((d) => d._key === mark)
        if (def?.href) {
          const to = linkTarget(def.href)
          node = to.startsWith('/') ? (
            <Link to={to}>{node}</Link>
          ) : (
            <a href={to} {...(/^https?:/.test(to) ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>
              {node}
            </a>
          )
        }
      }
    }
    return <span key={i}>{node}</span>
  })
}

/**
 * Portable Text as the site's long-form type: display-face headings, muted
 * body copy, champagne links, and images at the column's width. Consecutive
 * list items are gathered into one list.
 */
export function PortableText({ blocks: raw, imageWidth = 1400 }: { blocks: readonly RichBlock[]; imageWidth?: number }) {
  const blocks = expandBreaks(raw)
  const out: ReactNode[] = []
  for (let i = 0; i < blocks.length; i++) {
    const block = blocks[i]
    if (block._type === 'image') {
      out.push(
        <figure key={block._key} className="rt-figure">
          <img src={imageUrl(block.ref, { width: imageWidth })} alt={block.alt} loading="lazy" decoding="async" />
        </figure>,
      )
      continue
    }
    if (block.listItem) {
      const type = block.listItem
      const items: TextBlock[] = []
      while (i < blocks.length) {
        const next = blocks[i]
        if (next._type !== 'block' || next.listItem !== type) break
        items.push(next)
        i++
      }
      i--
      const List = type === 'number' ? 'ol' : 'ul'
      out.push(
        <List key={block._key} className="rt-list">
          {items.map((item) => (
            <li key={item._key}>{spans(item)}</li>
          ))}
        </List>,
      )
      continue
    }
    const content = spans(block)
    switch (block.style) {
      case 'h1':
      case 'h2':
        out.push(<h2 key={block._key} id={headingId(block)} className="rt-h2 font-display">{content}</h2>)
        break
      case 'h3':
        out.push(<h3 key={block._key} id={headingId(block)} className="rt-h3 font-display">{content}</h3>)
        break
      case 'h4':
      case 'h5':
      case 'h6':
        out.push(<h4 key={block._key} className="rt-h4">{content}</h4>)
        break
      case 'blockquote':
        out.push(<blockquote key={block._key} className="rt-quote font-display">{content}</blockquote>)
        break
      default:
        out.push(<p key={block._key} className="rt-p">{content}</p>)
    }
  }
  return <div className="rt">{out}</div>
}
