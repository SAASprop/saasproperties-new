import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { PROPERTY } from '../../lib/property'
import { useSectionReveal } from '../../lib/useSectionReveal'
import { scrollPageTo } from '../../lib/smooth-scroll'
import './styles.css'

gsap.registerPlugin(ScrollTrigger)

const { timeline } = PROPERTY

/**
 * Newest first. The data is kept earliest-first because that is how a history
 * is written down; the page reverses it because a buyer's first question is
 * "what are you doing now", and the answer should not be five scrolls away.
 */
const MILESTONES = [...timeline.milestones].reverse()
const LAST = MILESTONES.length - 1

/**
 * When the section pins and scroll drives it sideways. Wide enough for three
 * cards to read, tall enough that a pinned 100svh stage is not cropped, and
 * never under reduced motion — a pin is precisely the thing that setting asks
 * the page not to do. Everything else gets the swipe strip.
 */
const PIN_QUERY = '(min-width: 1024px) and (min-height: 620px) and (prefers-reduced-motion: no-preference)'

/** How far a photograph drifts inside its frame per milestone of distance, in percent. */
const DRIFT = 7

/**
 * Paints the section for a position along the timeline, where 0 is the newest
 * milestone and LAST the oldest. Fractional in between.
 *
 * One function for both modes, so the rail, the ticks, the counter and the
 * focus fade cannot disagree about where the reader is. Written straight to the
 * DOM rather than through state: it runs every frame of a scroll, and a React
 * render per frame would be the slowest possible way to move five opacities.
 */
function paint(section: HTMLElement, pos: number) {
  const current = Math.round(pos)

  const fill = section.querySelector<HTMLElement>('[data-tl="fill"]')
  if (fill) fill.style.transform = `scaleX(${LAST ? pos / LAST : 0})`

  section.querySelectorAll<HTMLElement>('[data-tl="tick"]').forEach((tick, i) => {
    tick.dataset.state = i === current ? 'current' : i < pos ? 'passed' : 'ahead'
    tick.setAttribute('aria-current', i === current ? 'step' : 'false')
  })

  section.querySelectorAll<HTMLElement>('[data-tl="card"]').forEach((card, i) => {
    const d = i - pos
    // Behind the reader, a card fades out fast — it has been read. Ahead, it
    // steps back gently, so the next one or two are visible as what is coming.
    const opacity = d < 0 ? 1 - Math.min(-d, 1) * 0.88 : 1 - Math.min(d, 2) * 0.3
    card.style.opacity = String(opacity)
    card.dataset.current = String(i === current)
  })

  const counter = section.querySelector<HTMLElement>('[data-tl="counter"]')
  if (counter) counter.textContent = String(current + 1).padStart(2, '0')
}

/**
 * Legacy — the house's record, as a road back in time.
 *
 * A horizontal timeline, read newest to oldest. On a desktop the section holds
 * the screen while the page's own scroll carries the milestones past: the rail
 * above fills as you go, each year lights as you reach it, and the card being
 * read is the only one at full strength. It is a scroll you are already making,
 * turned sideways — not a carousel you have to operate.
 *
 * On a phone or a tablet, and for anyone who has asked for reduced motion, it is
 * a strip you swipe instead, with the same rail tracking where you are. Pinning
 * the page under a thumb is the fastest way to make a visitor feel the site has
 * taken their scroll away from them.
 */
export function Timeline() {
  const root = useRef<HTMLElement>(null)
  const viewport = useRef<HTMLDivElement>(null)
  /** The pinned trigger, while in pin mode — the ticks need its range to jump. */
  const pin = useRef<ScrollTrigger | null>(null)

  // --- Entrance, and the pinned mode ------------------------------------
  useSectionReveal(root, (section) => {
    const all = (sel: string) => gsap.utils.toArray<HTMLElement>(sel, section)

    all('[data-tl="head"]').forEach((el, i) => {
      gsap.set(el, { visibility: 'visible' })
      gsap.from(el, {
        opacity: 0,
        y: 30,
        duration: 1.1,
        delay: i * 0.08,
        ease: 'power3.out',
        scrollTrigger: { trigger: el, start: 'top 88%', once: true },
      })
    })

    const cards = all('[data-tl="card"]')
    const frames = cards.map((c) => c.querySelector<HTMLElement>('[data-tl="frame"]'))
    const media = cards.map((c) => c.querySelector<HTMLElement>('[data-tl="media"]'))
    gsap.set(cards, { visibility: 'visible' })

    // The rule draws in from the left, the years arrive along it, and the
    // photographs uncover from their foot while settling back from an
    // overscale — the gesture every section on the page uses. They settle at
    // 1.16 rather than 1: the headroom is what the drift travels through.
    const entrance = gsap.timeline({
      defaults: { ease: 'expo.out' },
      scrollTrigger: { trigger: section, start: 'top 72%', once: true },
    })
    entrance
      .fromTo(
        section.querySelector('[data-tl="line"]'),
        { scaleX: 0 },
        { scaleX: 1, duration: 1.6, ease: 'power3.inOut' },
        0,
      )
      .fromTo(
        all('[data-tl="tick"]'),
        { opacity: 0, y: 8 },
        { opacity: 1, y: 0, duration: 0.9, stagger: 0.08, ease: 'power3.out' },
        0.35,
      )
      .fromTo(
        frames,
        { clipPath: 'inset(0% 0% 100% 0%)' },
        { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.5, stagger: 0.1 },
        0.1,
      )
      .fromTo(media, { scale: 1.34 }, { scale: 1.16, duration: 2, stagger: 0.1 }, 0.1)
      .fromTo(
        cards.map((c) => c.querySelector('[data-tl="copy"]')),
        { opacity: 0, y: 22 },
        { opacity: 1, y: 0, duration: 1.1, stagger: 0.1, ease: 'power3.out' },
        0.45,
      )

    const mm = gsap.matchMedia()
    mm.add(PIN_QUERY, () => {
      const track = section.querySelector<HTMLElement>('[data-tl="track"]')
      if (!track || cards.length < 2) return

      section.dataset.mode = 'pin'

      /** One milestone's travel: a card's width plus the gap after it. */
      const step = () => cards[1].offsetLeft - cards[0].offsetLeft
      const drift = media.map((m) => (m ? (gsap.quickSetter(m, 'xPercent') as (v: number) => void) : null))

      const tween = gsap.to(track, {
        x: () => -step() * LAST,
        ease: 'none',
        scrollTrigger: {
          trigger: section,
          start: 'top top',
          // Scroll distance equal to the distance travelled, so the track
          // moves exactly as far as the page would have: one pixel of wheel,
          // one pixel of travel.
          end: () => `+=${step() * LAST}`,
          pin: true,
          // Tied straight to the scroll position, with no lag and no snap.
          // Both used to be here and both made this section faster than the
          // rest of the page: the lag caught up in a rush after the wheel
          // stopped, and the snap then carried the track on to the next year by
          // itself — often further than the reader had scrolled. Lenis now
          // smooths the page as a whole, so the track eases exactly as every
          // other section does.
          scrub: true,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            const pos = self.progress * LAST
            paint(section, pos)
            drift.forEach((set, i) => set?.(gsap.utils.clamp(-DRIFT, DRIFT, (i - pos) * DRIFT)))
          },
        },
      })

      pin.current = tween.scrollTrigger ?? null
      paint(section, 0)

      return () => {
        pin.current = null
        delete section.dataset.mode
        // Cleared by hand: these were written by paint(), not by a tween, so
        // the revert does not know to take them back.
        cards.forEach((c) => {
          c.style.opacity = ''
        })
      }
    })

    return () => mm.revert()
  })

  // --- The swipe strip ----------------------------------------------------
  // Runs whatever the motion setting, because tracking where the reader is is
  // not animation. In pin mode the viewport does not scroll, so this is inert.
  useEffect(() => {
    const section = root.current
    const el = viewport.current
    if (!section || !el) return

    let frame = 0
    const update = () => {
      frame = 0
      if (section.dataset.mode === 'pin') return
      const cards = el.querySelectorAll<HTMLElement>('[data-tl="card"]')
      const step = cards.length > 1 ? cards[1].offsetLeft - cards[0].offsetLeft : 1
      paint(section, gsap.utils.clamp(0, LAST, el.scrollLeft / step))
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
  }, [])

  /** A year on the rail was chosen: travel to it, in whichever mode is live. */
  const goTo = (index: number) => {
    const section = root.current
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const behavior: ScrollBehavior = reduce ? 'auto' : 'smooth'

    const st = pin.current
    if (section?.dataset.mode === 'pin' && st) {
      // Through the page's own smooth scroll, so the jump eases like every
      // other scroll on the site.
      scrollPageTo(st.start + (st.end - st.start) * (index / LAST))
      return
    }

    const el = viewport.current
    const card = el?.querySelectorAll<HTMLElement>('[data-tl="card"]')[index]
    const first = el?.querySelector<HTMLElement>('[data-tl="card"]')
    if (el && card && first) el.scrollTo({ left: card.offsetLeft - first.offsetLeft, behavior })
  }

  return (
    <section id="legacy" ref={root} className="tl-section full-bleed" aria-labelledby="legacy-heading">
      <div className="tl-stage">
        <div className="tl-container">
          <div className="tl-head">
            <div>
              <p data-tl="head" className="tl-hide eyebrow">
                {timeline.caption}
              </p>
              <h2 id="legacy-heading" data-tl="head" className="tl-hide tl-heading font-display text-text">
                {timeline.heading}
              </h2>
            </div>
            <p data-tl="head" className="tl-hide tl-intro">
              {timeline.intro}
            </p>
          </div>

          {/* The rail: where you are, and a way to get anywhere else. */}
          <div className="tl-rail">
            <div className="tl-rail-track">
              <span data-tl="line" className="tl-rail-line" aria-hidden="true">
                <span data-tl="fill" className="tl-rail-fill" />
              </span>
              <ol className="tl-ticks" aria-label="Jump to a year">
                {MILESTONES.map((m, i) => (
                  <li
                    key={m.year}
                    className="tl-tick-slot"
                    // Evenly spaced along the rule, so the fill's position and
                    // the lit tick always agree.
                    style={{ left: `${LAST ? (i / LAST) * 100 : 0}%` }}
                  >
                    <button
                      type="button"
                      data-tl="tick"
                      data-state={i === 0 ? 'current' : 'ahead'}
                      className="tl-tick"
                      onClick={() => goTo(i)}
                      aria-label={`${m.year} — ${m.title}`}
                    >
                      <span className="tl-tick-dot" aria-hidden="true" />
                      <span className="tl-tick-year" aria-hidden="true">
                        {m.year}
                      </span>
                    </button>
                  </li>
                ))}
              </ol>
            </div>
            <p className="tl-counter" aria-hidden="true">
              <span data-tl="counter">01</span>
              <span className="tl-counter-sep" />
              {String(MILESTONES.length).padStart(2, '0')}
            </p>
          </div>
        </div>

        <div ref={viewport} className="tl-viewport">
          {/* `ol` because the order is the meaning — here, most recent first. */}
          <ol data-tl="track" className="tl-track">
            {MILESTONES.map((m, i) => (
              <li
                key={m.year}
                data-tl="card"
                data-current={i === 0 ? 'true' : 'false'}
                className="tl-card tl-hide"
              >
                <figure data-tl="frame" className="tl-frame">
                  <img
                    data-tl="media"
                    src={m.image.src}
                    alt={m.image.alt}
                    width={1600}
                    height={1000}
                    loading="lazy"
                    decoding="async"
                    draggable={false}
                    className="tl-media"
                  />
                  {/* The year, set large into the foot of the photograph — the
                      one thing on the card a skimming eye should catch. */}
                  <span className="tl-yearmark font-display" aria-hidden="true">
                    {m.year}
                  </span>
                </figure>
                <div data-tl="copy" className="tl-copy">
                  <h3 className="tl-title font-display">
                    <span className="sr-only">{m.year}: </span>
                    {m.title}
                  </h3>
                  <p className="tl-body">{m.body}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  )
}
