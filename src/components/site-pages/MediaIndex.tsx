import { useRef, useState } from 'react'
import { useMediaViews, type MediaView } from '../../lib/media'
import { href, navigate } from '../../lib/router'
import { useRise } from './useRise'
import { MediaCard } from './MediaCard'
import './site-pages.css'

/** Cards per screenful; "Show more" adds the same again. */
const PAGE = 12

/**
 * Every post and article, newest first, with tabs for blogs and news. Each tab
 * is an address of its own (/media/blogs/, /media/news/), as on the live site,
 * so a link to the news alone still works; moving between them keeps the
 * reader where they are.
 */
export function MediaIndex({ view }: { view: MediaView }) {
  const root = useRef<HTMLElement>(null)
  const [shown, setShown] = useState(PAGE)
  // A new tab starts from the top of its list.
  const [lastView, setLastView] = useState(view)
  /**
   * Whether the list on screen is the one the page opened with. Only that one
   * rises on scroll: the reveal is wired once, on mount, so cards rendered
   * later (another tab, "Show more") fade in by CSS instead of waiting for a
   * trigger that was never made for them.
   */
  const [opening, setOpening] = useState(true)
  if (lastView !== view) {
    setLastView(view)
    setShown(PAGE)
    setOpening(false)
  }
  useRise(root)
  const views = useMediaViews()

  const { items } = views[view]
  const visible = items.slice(0, shown)

  return (
    <section id="media" ref={root} className="sp-section sp-first" aria-labelledby="sp-media-heading">
      <div className="mx-auto max-w-[1600px] px-5 md:px-[3.75rem]">
        <p data-sp="rise" className="sp-hide eyebrow">
          Media
        </p>
        <h2 id="sp-media-heading" data-sp="rise" className="sp-hide sp-heading font-display">
          Latest from SAAS
        </h2>

        <nav data-sp="rise" className="sp-hide sp-tabs" aria-label="Media">
          {(Object.keys(views) as MediaView[]).map((key) => {
            const tab = views[key]
            return (
              <a
                key={key}
                href={href(tab.path)}
                className="sp-tab"
                aria-current={key === view ? 'page' : undefined}
                onClick={(event) => {
                  if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
                  event.preventDefault()
                  navigate(tab.path, { keepScroll: true })
                }}
              >
                {tab.label}
                <span className="sp-tab-count">{String(tab.items.length).padStart(2, '0')}</span>
              </a>
            )
          })}
        </nav>

        <p className="sr-only" aria-live="polite">
          Showing {visible.length} of {items.length}
        </p>

        {/* Keyed on the tab, so a new list plays its own entrance. */}
        <div key={view} className="sp-cards">
          {visible.map((item, i) => (
            <MediaCard key={item.key} item={item} rise={opening && i < PAGE} />
          ))}
        </div>

        {shown < items.length && (
          <div className="sp-more-row">
            <button type="button" className="sp-btn" onClick={() => setShown((n) => n + PAGE)}>
              Show more
              <span className="sp-tab-count">{items.length - shown} more</span>
            </button>
          </div>
        )}
      </div>
    </section>
  )
}
