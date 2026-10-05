import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { ArrowRight, ChevronUp } from 'lucide-react'
import type { NavItem } from './Navbar'

/** What a project page hands the bar for its section dock. */
export interface ProjectNavConfig {
  /** The project's name, for the accessible labels. */
  name: string
  /** Its wordmark, white on transparency — set in the site bar's right corner. */
  mark: { src: string; alt: string }
  /** This page's sections, in page order. */
  links: readonly NavItem[]
  /** The enquiry call to action, scrolling to this page's form. */
  cta: { label: string; id: string }
}

/**
 * The project dock: a project page's own navigation, floating at the foot of
 * the screen.
 *
 * Two levels of navigation, each in its own place. The site bar at the top is
 * identical on every page, so the way home is where the visitor left it. This
 * dock is the page's: the sections with the one in view lit, and the enquiry.
 * Nothing else — the project's name is already in the bar's corner, and the
 * way back is Our Projects in the bar. At the foot rather than under the bar so
 * the hero keeps its top edge clear, and so on a phone it sits under the thumb.
 *
 * It stays out of the hero's opening frame, rising in once the overview starts,
 * and steps aside again at the enquiry form — the call to action is redundant
 * there, and over the form and the footer it would only be in the way.
 *
 * Two layouts, both clear of the chat bubble in the bottom-right corner:
 *
 *   - Wide screens get the whole row, centred. At 1280px and up the row's
 *     right end stays well inside the bubble's corner.
 *   - Below that, a compact dock: the current section — which opens the list
 *     of sections above it — and Enquire. On a phone it runs from the left
 *     edge to just short of the bubble, level with it, so the two read as one
 *     row along the foot of the screen.
 */
export function ProjectNav({
  config,
  activeId,
  muted,
  onSection,
}: {
  config: ProjectNavConfig
  activeId: string | undefined
  /** Something else has the screen — the mobile menu. */
  muted: boolean
  onSection: (id: string) => void
}) {
  const root = useRef<HTMLDivElement>(null)
  const [pastHero, setPastHero] = useState(false)
  const [sheetWanted, setSheetOpen] = useState(false)

  const index = config.links.findIndex((link) => link.id === activeId)
  const current = config.links[Math.max(0, index)]
  const atEnquiry = activeId === config.cta.id
  const shown = pastHero && !atEnquiry && !muted
  /** The section list only stays open while the dock is there to hold it. */
  const sheetOpen = sheetWanted && shown

  // Past the hero, off one scroll handler coalesced into a frame.
  useEffect(() => {
    let frame = 0
    const measure = () => {
      frame = 0
      const first = document.getElementById(config.links[0].id)
      setPastHero(Boolean(first) && first!.getBoundingClientRect().top < window.innerHeight * 0.6)
    }
    const onScroll = () => {
      if (frame === 0) frame = requestAnimationFrame(measure)
    }
    measure()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll, { passive: true })
    return () => {
      if (frame !== 0) cancelAnimationFrame(frame)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [config.links])

  // The section list closes on Escape, on a press anywhere outside it, and as
  // soon as the page scrolls — so it can never be left open behind a dock
  // that has sunk away, to reappear with it.
  useEffect(() => {
    if (!sheetOpen) return
    const shut = () => setSheetOpen(false)
    const onDown = (event: PointerEvent) => {
      if (!root.current?.contains(event.target as Node)) shut()
    }
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') shut()
    }
    document.addEventListener('pointerdown', onDown)
    window.addEventListener('keydown', onKey)
    window.addEventListener('scroll', shut, { passive: true })
    return () => {
      document.removeEventListener('pointerdown', onDown)
      window.removeEventListener('keydown', onKey)
      window.removeEventListener('scroll', shut)
    }
  }, [sheetOpen])

  // The wide dock's lit section has a pill of light behind it that slides to
  // the next one rather than jumping. Measured from the buttons themselves, and
  // re-measured when the row changes size — the webfont landing, a resize.
  const list = useRef<HTMLDivElement>(null)
  const pill = useRef<HTMLSpanElement>(null)
  useLayoutEffect(() => {
    const row = list.current
    const light = pill.current
    if (!row || !light) return
    const place = () => {
      const lit = row.querySelector<HTMLElement>('[aria-current="true"]')
      if (!lit) {
        light.style.opacity = '0'
        return
      }
      light.style.opacity = '1'
      light.style.width = `${lit.offsetWidth}px`
      light.style.transform = `translateX(${lit.offsetLeft}px)`
    }
    place()
    const observer = new ResizeObserver(place)
    observer.observe(row)
    return () => observer.disconnect()
  }, [activeId])

  const go = (id: string) => {
    setSheetOpen(false)
    onSection(id)
  }

  return (
    <div
      ref={root}
      className="pdock"
      data-shown={shown ? 'true' : 'false'}
      // Out of the tab order and the accessibility tree while it is away.
      inert={!shown}
    >
      {/* --- Wide ------------------------------------------------------ */}
      <nav aria-label={`${config.name} sections`} className="pdock-bar pdock-wide">
        <div ref={list} className="pdock-links">
          <span ref={pill} aria-hidden="true" className="pdock-pill" />
          {config.links.map((link) => (
            <button
              key={link.id}
              type="button"
              onClick={() => go(link.id)}
              aria-current={activeId === link.id ? 'true' : undefined}
              className="pdock-link"
            >
              {link.label}
            </button>
          ))}
        </div>

        <button type="button" onClick={() => go(config.cta.id)} className="pdock-cta group">
          {config.cta.label}
          <ArrowRight
            size={14}
            strokeWidth={1.5}
            aria-hidden="true"
            className="transition-transform duration-500 group-hover:translate-x-0.5"
          />
        </button>
      </nav>

      {/* --- Compact --------------------------------------------------- */}
      <nav aria-label={`${config.name} sections`} className="pdock-compact">
        {/* The section list, opening upward from the dock. */}
        <div className="pdock-sheet" data-open={sheetOpen ? 'true' : 'false'} id="pdock-sheet">
          <p className="pdock-sheet-title">{config.name}</p>
          <ul>
            {config.links.map((link, i) => (
              <li key={link.id}>
                <button
                  type="button"
                  onClick={() => go(link.id)}
                  aria-current={activeId === link.id ? 'true' : undefined}
                  className="pdock-sheet-item"
                >
                  <span className="pdock-num">{String(i + 1).padStart(2, '0')}</span>
                  {link.label}
                </button>
              </li>
            ))}
          </ul>
        </div>

        <div className="pdock-bar">
          <button
            type="button"
            onClick={() => setSheetOpen((open) => !open)}
            aria-expanded={sheetOpen}
            aria-controls="pdock-sheet"
            className="pdock-current"
          >
            <span className="pdock-num">
              {String(Math.max(0, index) + 1).padStart(2, '0')}
              <span className="pdock-total"> / {String(config.links.length).padStart(2, '0')}</span>
            </span>
            <span className="pdock-current-label">{current.label}</span>
            <ChevronUp size={14} strokeWidth={1.5} aria-hidden="true" className="pdock-chevron" />
          </button>

          <button type="button" onClick={() => go(config.cta.id)} className="pdock-cta">
            Enquire
          </button>
        </div>
      </nav>
    </div>
  )
}
