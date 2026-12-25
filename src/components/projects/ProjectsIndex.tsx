import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { Flip } from 'gsap/Flip'
import { ArrowRight, ArrowUpRight } from 'lucide-react'
import { useCompany, usePortfolio, type PropertyGroup, type PropertyItem } from '../../lib/company'
import { useProjectsPage } from '../../lib/projects-page'
import { stripMarkers } from '../../lib/stega'
import { navigate } from '../../lib/router'
import { ROUTES } from '../../lib/routes'
import { setEnquiryInterest } from '../../lib/enquiry'
import { useMotionDisabled } from '../../lib/motion'
import { useSectionReveal } from '../../lib/useSectionReveal'
import { Link } from '../Link'
import { ProjectImage } from '../ProjectImage'
import './styles.css'

gsap.registerPlugin(ScrollTrigger, Flip)

const ALL_KEY = 'all'

const pad = (n: number) => String(n).padStart(2, '0')

/**
 * The filter to open on: ?emirate=abu-dhabi picks Abu Dhabi, as the live
 * site's /properties/abu-dhabi page did (that address redirects here).
 */
function initialFilter(groups: PropertyGroup[]): string {
  const wanted = new URLSearchParams(window.location.search).get('emirate')
  if (!wanted) return ALL_KEY
  const slug = (place: string) => stripMarkers(place).trim().toLowerCase().replace(/[^a-z0-9]+/g, '-')
  return groups.find((group) => slug(group.place) === wanted)?.id ?? ALL_KEY
}

/**
 * The Our Projects index: every address in one grid.
 *
 * Laid out the way a developer's brochure index is — a photograph, a number,
 * the name, one line about it — and filtered by emirate, since where is the
 * first thing a buyer sorts on. The cards are the site's 4:5 plates, so a
 * building looks the same here as in the home portfolio and the nav panel.
 *
 * Every card leads somewhere. The one project with a page opens it; the rest
 * offer an enquiry, which opens the Contact Us form with the building already
 * named in the message. A grid
 * of pictures that go nowhere is a gallery; a buyer who likes one should be one
 * press from asking about it.
 */
export function ProjectsIndex() {
  const root = useRef<HTMLElement>(null)
  const group = useRef<HTMLDivElement>(null)
  const { groups } = useCompany().properties
  const copy = useProjectsPage().index
  /** Every project, numbered once so an address keeps its number under a filter. */
  const all = usePortfolio()
  // Keyed by group id, never by the emirate's visible text, which carries
  // markers in the Pages tab and changes as it is edited.
  const filters = useMemo(
    () => [
      { key: ALL_KEY, label: copy.all, count: all.length },
      ...groups.map((group) => ({ key: group.id, label: group.place, count: group.items.length })),
    ],
    [groups, copy.all, all.length],
  )
  const [filter, setFilter] = useState<string>(() => initialFilter(groups))
  /** The grid's layout just before a filter change, for Flip to animate from. */
  const flipState = useRef<Flip.FlipState | null>(null)
  /** The row-by-row reveal, until a filter change makes it moot. */
  const batches = useRef<ScrollTrigger[]>([])
  const reducedMotion = useMotionDisabled()

  const visible = (groupId: string) => filter === ALL_KEY || filter === groupId
  const shown = all.filter(({ groupId }) => visible(groupId)).length
  const filterName = stripMarkers(groups.find((group) => group.id === filter)?.place ?? '')

  // --- Entrance ------------------------------------------------------------
  useSectionReveal(root, (section) => {
    const all = (sel: string) => gsap.utils.toArray<HTMLElement>(sel, section)

    all('[data-pj="rise"]').forEach((el, i) => {
      gsap.set(el, { visibility: 'visible' })
      gsap.from(el, {
        opacity: 0,
        y: 28,
        duration: 1.1,
        delay: i * 0.08,
        ease: 'power3.out',
        scrollTrigger: { trigger: el, start: 'top 90%', once: true },
      })
    })

    // Each card uncovers from its foot as the photograph settles back from an
    // overscale, and its words rise in behind — the site's one gesture, run a
    // row at a time as rows arrive rather than all at once.
    const cards = all('[data-pj="card"]')
    gsap.set(cards, { visibility: 'visible' })
    gsap.set(all('[data-pj="frame"]'), { clipPath: 'inset(0% 0% 100% 0%)' })
    gsap.set(all('[data-pj="media"]'), { scale: 1.2 })
    gsap.set(all('[data-pj="copy"]'), { opacity: 0, y: 22 })

    batches.current = ScrollTrigger.batch(cards, {
      start: 'top 88%',
      once: true,
      onEnter: (batch) => {
        const els = batch as HTMLElement[]
        const pick = (sel: string) => els.map((el) => el.querySelector(sel))
        gsap
          .timeline({ defaults: { ease: 'expo.out' } })
          .to(pick('[data-pj="frame"]'), { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.4, stagger: 0.1 }, 0)
          .to(pick('[data-pj="media"]'), { scale: 1, duration: 1.8, stagger: 0.1 }, 0)
          // clearProps: a leftover translate(0, 0) makes the copy the
          // positioning box for the name's stretched link, which then covers
          // only the words instead of the whole card.
          .to(
            pick('[data-pj="copy"]'),
            { opacity: 1, y: 0, duration: 1, stagger: 0.1, ease: 'power3.out', clearProps: 'transform' },
            0.35,
          )
      },
    })

    return () => {
      batches.current = []
    }
  })

  /**
   * Put every card in its revealed state at once. A filter can bring in a card
   * that has not scrolled into view yet, and it would arrive still clipped shut.
   */
  const finishReveal = (section: HTMLElement) => {
    batches.current.forEach((trigger) => trigger.kill())
    batches.current = []
    const all = (sel: string) => gsap.utils.toArray<HTMLElement>(sel, section)
    gsap.set(all('[data-pj="card"]'), { visibility: 'visible' })
    gsap.set(all('[data-pj="frame"]'), { clipPath: 'inset(0% 0% 0% 0%)' })
    gsap.set(all('[data-pj="media"]'), { scale: 1 })
    gsap.set(all('[data-pj="copy"]'), { opacity: 1, clearProps: 'transform' })
  }

  const choose = (key: string) => {
    if (key === filter) return
    const section = root.current
    if (section && !reducedMotion) {
      finishReveal(section)
      flipState.current = Flip.getState(section.querySelectorAll('[data-pj="card"]'))
    }
    setFilter(key)
  }

  // --- Filtering: the grid rearranges rather than jumps ---------------------
  useLayoutEffect(() => {
    const state = flipState.current
    if (!state) return
    flipState.current = null

    Flip.from(state, {
      duration: 0.75,
      ease: 'power3.inOut',
      // Out of the grid's flow while they move, so the cards that stay can
      // travel to their new cells without the grid reflowing under them.
      absolute: true,
      onEnter: (els) =>
        gsap.fromTo(
          els,
          { opacity: 0, y: 32 },
          { opacity: 1, y: 0, duration: 0.6, stagger: 0.05, delay: 0.2, ease: 'power3.out', clearProps: 'transform' },
        ),
      onLeave: (els) => gsap.to(els, { opacity: 0, duration: 0.3, ease: 'power1.out' }),
      // The page below just changed height.
      onComplete: () => ScrollTrigger.refresh(),
    })
  }, [filter])

  // --- The filter's sliding underline ---------------------------------------
  useLayoutEffect(() => {
    const bar = group.current
    if (!bar) return
    const place = () => {
      const active = bar.querySelector<HTMLElement>('[aria-pressed="true"]')
      if (!active) return
      bar.style.setProperty('--pj-ind-x', `${active.offsetLeft}px`)
      bar.style.setProperty('--pj-ind-w', `${active.offsetWidth}px`)
    }
    place()
    // Webfonts change the labels' widths once they land.
    void document.fonts?.ready.then(place)
    window.addEventListener('resize', place)
    return () => window.removeEventListener('resize', place)
  }, [filter, filters])

  // Reduced motion never builds the reveal, so there is nothing to finish; but
  // the flag can flip while the page is open, and a half-revealed grid must not
  // be left behind if it does.
  useEffect(() => {
    if (reducedMotion && root.current) finishReveal(root.current)
  }, [reducedMotion])

  return (
    <section id="projects" ref={root} className="pj-section" aria-labelledby="projects-heading">
      <div className="mx-auto max-w-[1600px] px-5 md:px-[3.75rem]">
        <div className="pj-head">
          <div>
            <p data-pj="rise" className="pj-hide eyebrow">
              {copy.caption}
            </p>
            <h2
              id="projects-heading"
              data-pj="rise"
              className="pj-hide mt-5 font-display text-3xl uppercase leading-[1.08] tracking-[-0.02em] text-text sm:text-4xl lg:mt-6 lg:text-[2.75rem]"
            >
              {copy.heading}
            </h2>
          </div>

          <div
            ref={group}
            data-pj="rise"
            className="pj-hide pj-filter"
            role="group"
            aria-label={copy.filterLabel}
          >
            {filters.map((f) => (
              <button
                key={f.key}
                type="button"
                className="pj-filter-btn"
                aria-pressed={filter === f.key}
                onClick={() => choose(f.key)}
              >
                {f.label}
                <span className="pj-filter-count">{pad(f.count)}</span>
              </button>
            ))}
            <span className="pj-filter-ind" aria-hidden="true" />
          </div>
        </div>

        {/* Said aloud when the filter changes, since the change is otherwise
            only visible. */}
        <p className="sr-only" aria-live="polite">
          {filter === ALL_KEY ? `Showing all ${shown} projects` : `Showing ${shown} projects in ${filterName}`}
        </p>

        <ul className="pj-grid">
          {all.map(({ item, place, groupId }, index) => (
            <Card key={item.id} item={item} place={place} index={index} hidden={!visible(groupId)} />
          ))}
        </ul>
      </div>
    </section>
  )
}

function Card({
  item,
  place,
  index,
  hidden,
}: {
  item: PropertyItem
  place: string
  index: number
  hidden: boolean
}) {
  const copy = useProjectsPage().index
  return (
    <li data-pj="card" className="pj-card" data-linked={item.href ? 'true' : 'false'} hidden={hidden}>
      <article className="pj-article">
        <div data-pj="frame" className="pj-frame">
          {/* The hover zoom lives on this wrapper rather than on the image, so
              it never competes with the reveal, which scales the image. */}
          <span className="pj-zoom">
            <ProjectImage
              item={item}
              loading={index < 3 ? 'eager' : 'lazy'}
              className="pj-media"
              imgProps={{ 'data-pj': 'media' }}
            />
          </span>
        </div>

        <div data-pj="copy" className="pj-copy">
          <p className="pj-meta">
            <span className="pj-idx">{pad(index + 1)}</span>
            {place}
          </p>
          <h3 className="pj-title font-display">
            {item.href ? (
              // The name is the link, and it is stretched over the whole card —
              // one link per card, announced once, rather than a card-sized
              // anchor that reads out every word inside it.
              <Link to={item.href} className="pj-link">
                {item.name}
              </Link>
            ) : (
              item.name
            )}
          </h3>
          <p className="pj-summary">{item.summary}</p>

          {item.href ? (
            <span className="pj-cta" aria-hidden="true">
              {copy.viewProject}
              <ArrowUpRight size={14} strokeWidth={1.25} />
            </span>
          ) : (
            <button
              type="button"
              className="pj-cta pj-cta--button"
              // To the Contact Us form, which opens with this building named.
              onClick={() => {
                setEnquiryInterest(stripMarkers(item.name))
                navigate(ROUTES.contact, { hash: 'contact-form' })
              }}
              aria-label={`${stripMarkers(copy.enquire)} about ${stripMarkers(item.name)}`}
            >
              {copy.enquire}
              <ArrowRight size={14} strokeWidth={1.25} aria-hidden="true" />
            </button>
          )}
        </div>
      </article>
    </li>
  )
}
