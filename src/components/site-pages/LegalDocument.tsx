import { useRef } from 'react'
import { PortableText } from '../rich-text/PortableText'
import { headingId, type RichBlock } from '../rich-text/blocks'
import { scrollToId } from '../../lib/router'
import { useRise } from './useRise'
import './site-pages.css'

/**
 * A legal page's text, with its contents beside it: every heading listed, so a
 * reader looking for "cookies" finds it without reading the policy through.
 * The list stays in view as the text scrolls, on a screen wide enough for both.
 */
export function LegalDocument({ heading, body }: { heading: string; body: readonly RichBlock[] }) {
  const root = useRef<HTMLElement>(null)
  useRise(root)

  const contents = body.flatMap((block) =>
    block._type === 'block' && /^h[1-3]$/.test(block.style)
      ? [{ id: headingId(block), label: block.children.map((c) => c.text).join('') }]
      : [],
  )

  return (
    <section ref={root} className="sp-section sp-first" aria-labelledby="sp-doc-heading">
      <div className="mx-auto max-w-[1600px] px-5 md:px-[3.75rem]">
        <div className="sp-doc">
          <nav className="sp-doc-toc hidden lg:block" aria-label="On this page">
            <div data-sp="rise" data-lenis-prevent className="sp-hide sp-doc-toc-inner">
              <p className="sp-toc-title">On this page</p>
              <ol className="sp-toc">
                {contents.map((item) => (
                  <li key={item.id}>
                    <a
                      href={`#${item.id}`}
                      onClick={(event) => {
                        event.preventDefault()
                        scrollToId(item.id)
                      }}
                    >
                      {item.label}
                    </a>
                  </li>
                ))}
              </ol>
            </div>
          </nav>

          <div className="sp-doc-body">
            <h2 id="sp-doc-heading" data-sp="rise" className="sp-hide sp-heading font-display">
              {heading}
            </h2>
            <div data-sp="rise" className="sp-hide mt-10">
              <PortableText blocks={body} />
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
