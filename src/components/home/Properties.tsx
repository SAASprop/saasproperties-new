import { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { ArrowLeft, ArrowRight, ArrowUpRight } from 'lucide-react'
import { ROUTES } from '../../lib/routes'
import { COMPANY, type PropertyItem } from '../../lib/company'
import { useMotionDisabled } from '../../lib/motion'
import { Link } from '../Link'
import { ProjectImage } from '../ProjectImage'
import { useSectionReveal } from '../../lib/useSectionReveal'
import './styles.css'
import './properties.css'

const { properties } = COMPANY

/** Flat, in group order — the plates are one row, the groups only label them. */
const ALL: { item: PropertyItem; place: string }[] = properties.groups.flatMap((group) =>
  group.items.map((item) => ({ item, place: group.place })),
)

/** How far the photograph drifts inside its frame across the rail, in percent. */
const DRIFT = 5

/**
 * The portfolio.
 *
 * One row of tall plates, sized so the section holds a single screen. At five
 * projects they sat side by side; at ten they no longer can without each one
 * becoming a sliver, so the row is a rail — four and a bit in view, the edge of
 * the next telling you there is more. Three ways along it, because visitors
 * arrive with different hands: drag with a mouse, swipe or scroll with a
 * trackpad, or the two arrows.
 *
 * Moving the rail moves the photographs a little inside their frames, against
 * the direction of travel. It is the same depth cue the vertical sections get
 * from parallax, turned on its side, and it is what makes the rail feel like
 * looking along a street rather than flicking through a stack.
 */
function Plate({ item, place, index }: { item: PropertyItem; place: string; index: number }) {
  const inner = (
    <>
      <span className="pf-frame">
        <ProjectImage
          item={item}
          loading={index < 5 ? 'eager' : 'lazy'}
          className="pf-media"
          imgProps={{ 'data-pf': 'media' }}
        />
        {item.href && (
          <span className="pf-cta" aria-hidden="true">
            View project
            <ArrowUpRight size={13} strokeWidth={1.25} />
          </span>
        )}
      </span>

      <span className="pf-meta">
        <span className="pf-place">
          <span className="pf-idx">{String(index + 1).padStart(2, '0')}</span>
          {place}
        </span>
        <span className="pf-name font-display">{item.name}</span>
      </span>
    </>
  )

  return (
    <li className="pf-item" data-pf="plate" data-linked={item.href ? 'true' : 'false'}>
      {item.href ? (
        // draggable=false: a browser's native link drag would otherwise start
        // the moment the rail's own drag does, and carry off a ghost URL.
        <Link to={item.href} className="pf-card" draggable={false}>
          {inner}
        </Link>
      ) : (
        <span className="pf-card">{inner}</span>
      )}
    </li>
  )
}

export function Properties() {
  const root = useRef<HTMLElement>(null)
  const rail = useRef<HTMLUListElement>(null)
  const fill = useRef<HTMLSpanElement>(null)
  const reducedMotion = useMotionDisabled()
  const [ends, setEnds] = useState({ atStart: true, atEnd: false })

  // --- Entrance --------------------------------------------------------
  useSectionReveal(root, (section) => {
    const all = (sel: string) => gsap.utils.toArray<HTMLElement>(sel, section)

    all('[data-pf="rise"]').forEach((el) => {
      gsap.set(el, { visibility: 'visible' })
      gsap.from(el, {
        opacity: 0,
        y: 30,
        duration: 1.2,
        ease: 'power3.out',
        scrollTrigger: { trigger: el, start: 'top 88%', once: true },
      })
    })

    // Each plate uncovers from its own foot while the photograph settles back
    // from an overscale, staggered left to right — the timeline's gesture, so
    // the page reads as one hand. Settles at 1.12 rather than 1: the headroom
    // is what the drift moves through without showing the frame's edge.
    const plates = all('[data-pf="plate"]')
    gsap.set(plates, { visibility: 'visible' })

    const reveal = gsap.timeline({
      defaults: { ease: 'expo.out' },
      scrollTrigger: { trigger: section, start: 'top 70%', once: true },
    })
    reveal.fromTo(
      plates.map((el) => el.querySelector('.pf-frame')),
      { clipPath: 'inset(0% 0% 100% 0%)' },
      { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.4, stagger: 0.07 },
      0,
    )
    reveal.fromTo(
      all('[data-pf="media"]'),
      { scale: 1.3 },
      { scale: 1.12, duration: 1.8, stagger: 0.07 },
      0,
    )
    reveal.fromTo(
      plates.map((el) => el.querySelector('.pf-meta')),
      { opacity: 0, y: 18 },
      { opacity: 1, y: 0, duration: 1, stagger: 0.07, ease: 'power3.out' },
      0.45,
    )
    reveal.fromTo(
      section.querySelector('.pf-progress'),
      { scaleX: 0 },
      { scaleX: 1, duration: 1.4, ease: 'power3.inOut' },
      0.3,
    )
  })

  // --- Rail: progress, ends, drift ---------------------------------------
  useEffect(() => {
    const el = rail.current
    if (!el) return

    const media = Array.from(el.querySelectorAll<HTMLElement>('[data-pf="media"]'))
    const setters = media.map((m) => gsap.quickSetter(m, 'xPercent') as (v: number) => void)
    let frame = 0

    const update = () => {
      frame = 0
      const max = el.scrollWidth - el.clientWidth
      const progress = max > 0 ? el.scrollLeft / max : 0

      // The fill shows how much of the rail is in view as well as where, so a
      // visitor can see at a glance that four of ten is not the whole thing.
      if (fill.current) {
        const span = el.clientWidth / el.scrollWidth
        fill.current.style.width = `${span * 100}%`
        fill.current.style.left = `${progress * (1 - span) * 100}%`
      }

      setEnds((prev) => {
        const atStart = el.scrollLeft < 4
        const atEnd = el.scrollLeft > max - 4
        return prev.atStart === atStart && prev.atEnd === atEnd ? prev : { atStart, atEnd }
      })

      if (reducedMotion) return
      // Each photograph drifts by where its plate sits across the rail's width:
      // one entering from the right starts shifted left and travels to centre.
      const box = el.getBoundingClientRect()
      const mid = box.left + box.width / 2
      media.forEach((m, i) => {
        const plate = m.closest('.pf-frame')?.getBoundingClientRect()
        if (!plate) return
        const offset = (plate.left + plate.width / 2 - mid) / (box.width / 2)
        setters[i](gsap.utils.clamp(-DRIFT, DRIFT, -offset * DRIFT))
      })
    }

    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update)
    }

    update()
    el.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', schedule)
    return () => {
      cancelAnimationFrame(frame)
      el.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', schedule)
    }
  }, [reducedMotion])

  // --- Rail: mouse drag --------------------------------------------------
  // Mouse only. Touch and trackpads already scroll the rail natively, and
  // doing it for them would fight the browser's own momentum.
  useEffect(() => {
    const el = rail.current
    if (!el) return

    let startX = 0
    let startScroll = 0
    let moved = false
    let down = false

    const onMove = (event: PointerEvent) => {
      if (!down) return
      const dx = event.clientX - startX
      if (!moved && Math.abs(dx) > 5) {
        moved = true
        el.dataset.dragging = 'true'
      }
      if (moved) el.scrollLeft = startScroll - dx
    }

    const onUp = () => {
      if (!down) return
      down = false
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerup', onUp)
      if (!moved) return

      // A drag must not also be a click on whatever plate it ended over.
      const swallow = (event: MouseEvent) => {
        event.preventDefault()
        event.stopPropagation()
      }
      el.addEventListener('click', swallow, { capture: true, once: true })
      window.setTimeout(() => el.removeEventListener('click', swallow, { capture: true }), 0)

      // Snapping is off while dragging (it would fight every pixel), so the
      // rail is settled onto the nearest plate by hand when the drag ends.
      delete el.dataset.dragging
      const step = stepOf(el)
      if (step) el.scrollTo({ left: Math.round(el.scrollLeft / step) * step, behavior: 'smooth' })
    }

    const onDown = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse' || event.button !== 0) return
      down = true
      moved = false
      startX = event.clientX
      startScroll = el.scrollLeft
      window.addEventListener('pointermove', onMove)
      window.addEventListener('pointerup', onUp)
    }

    el.addEventListener('pointerdown', onDown)
    return () => {
      el.removeEventListener('pointerdown', onDown)
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerup', onUp)
    }
  }, [])

  const page = (direction: 1 | -1) => {
    const el = rail.current
    if (!el) return
    const step = stepOf(el)
    if (!step) return
    // One plate fewer than fit, so the last plate in view becomes the first:
    // the eye keeps its place across the jump.
    const perView = Math.max(1, Math.floor(el.clientWidth / step) - 1)
    el.scrollTo({
      left: Math.round(el.scrollLeft / step + direction * perView) * step,
      behavior: reducedMotion ? 'auto' : 'smooth',
    })
  }

  return (
    <section id="properties" ref={root} className="pf-section" aria-labelledby="properties-heading">
      <div className="mx-auto max-w-[1600px] px-5 md:px-[3.75rem]">
        <div className="pf-head">
          <div>
            <p data-pf="rise" className="hm-hide eyebrow">
              {properties.caption}
            </p>
            <h2
              id="properties-heading"
              data-pf="rise"
              className="hm-hide mt-5 font-display text-3xl uppercase leading-[1.08] tracking-[-0.02em] text-text sm:text-4xl lg:mt-6 lg:text-[2.75rem]"
            >
              {properties.heading}
            </h2>
          </div>

          <div data-pf="rise" className="hm-hide pf-aside">
            <div>
              <p className="text-base leading-relaxed tracking-[0.02em] text-muted">{properties.intro}</p>
              {/* The way from this teaser to every project, with its summary. */}
              <Link to={ROUTES.projects} className="pf-all">
                View all projects
                <ArrowUpRight size={13} strokeWidth={1.25} aria-hidden="true" />
              </Link>
            </div>
            <div className="pf-controls">
              <button
                type="button"
                className="pf-arrow"
                onClick={() => page(-1)}
                disabled={ends.atStart}
                aria-label="Previous projects"
                aria-controls="pf-rail"
              >
                <ArrowLeft size={16} strokeWidth={1.25} aria-hidden="true" />
              </button>
              <button
                type="button"
                className="pf-arrow"
                onClick={() => page(1)}
                disabled={ends.atEnd}
                aria-label="Next projects"
                aria-controls="pf-rail"
              >
                <ArrowRight size={16} strokeWidth={1.25} aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Full-bleed, so the rail runs off the right edge of the screen — which
          is what says "there is more" without a word. Its inset matches the
          container's, so the first plate lines up under the heading. */}
      <ul
        id="pf-rail"
        ref={rail}
        className="pf-rail"
        // Focusable so the arrow keys scroll it; labelled so a screen reader
        // announces what it has landed on.
        tabIndex={0}
        aria-label={`${ALL.length} projects`}
      >
        {ALL.map(({ item, place }, index) => (
          <Plate key={item.name} item={item} place={place} index={index} />
        ))}
      </ul>

      <div className="mx-auto max-w-[1600px] px-5 md:px-[3.75rem]">
        <div className="pf-progress" aria-hidden="true">
          <span ref={fill} className="pf-progress-fill" />
        </div>
      </div>
    </section>
  )
}

/** One plate's width plus the gap after it — the rail's unit of travel. */
function stepOf(rail: HTMLElement) {
  const [a, b] = rail.querySelectorAll<HTMLElement>('.pf-item')
  if (!a) return 0
  return b ? b.offsetLeft - a.offsetLeft : a.offsetWidth
}
