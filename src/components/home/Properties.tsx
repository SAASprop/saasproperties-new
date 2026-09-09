import { useRef } from 'react'
import gsap from 'gsap'
import { COMPANY, type PropertyItem } from '../../lib/company'
import { Link } from '../Link'
import { useSectionReveal } from '../../lib/useSectionReveal'
import './styles.css'

const { properties } = COMPANY

/** Flat, in group order — the plates are one row, the groups only label them. */
const ALL: { item: PropertyItem; place: string }[] = properties.groups.flatMap((group) =>
  group.items.map((item) => ({ item, place: group.place })),
)

/**
 * The portfolio.
 *
 * One row of tall plates, sized so the whole section holds a single screen. It
 * was a three-across grid of 4:5 cards with a status pill and a paragraph each,
 * which ran to well over a viewport and asked to be scrolled through rather than
 * looked at. Five properties in one glance is the point of a portfolio.
 *
 * A property is a photograph and a name. The emirate sits above the name as a
 * small label rather than getting a heading of its own, because a row broken
 * into two headed blocks stops reading as one portfolio.
 *
 * On a phone the row becomes a scroll-snap strip showing a plate and a half, so
 * it stays one screen tall there too — a five-item vertical stack would be five
 * screens, which is the problem this replaced.
 */
function Plate({ item, place, index }: { item: PropertyItem; place: string; index: number }) {
  const inner = (
    <>
      <span className="pf-frame">
        <img
          src={item.image.src}
          alt={item.image.alt}
          loading={index < 3 ? 'eager' : 'lazy'}
          decoding="async"
          width={1400}
          height={1800}
        />
      </span>

      <span className="pf-meta">
        <span className="pf-place">{place}</span>
        <span className="pf-name font-display">{item.name}</span>
      </span>
    </>
  )

  return (
    <li className="pf-item" data-pf="plate" data-linked={item.href ? 'true' : 'false'}>
      {item.href ? (
        <Link to={item.href} className="pf-card">
          {inner}
        </Link>
      ) : (
        // No href, so not an anchor: a link that goes nowhere is worse for a
        // keyboard visitor than plain content.
        <span className="pf-card">{inner}</span>
      )}
    </li>
  )
}

export function Properties() {
  const root = useRef<HTMLElement>(null)

  useSectionReveal(root, (section) => {
    const all = (sel: string) => gsap.utils.toArray<HTMLElement>(sel, section)

    // --- Heading -------------------------------------------------------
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

    // --- The row -------------------------------------------------------
    // Each plate uncovers from its own foot while the photograph inside settles
    // back from an overscale, staggered left to right. Two speeds in one
    // gesture, which is what the timeline and the tenets both use — the row
    // reads as the same hand.
    const plates = all('[data-pf="plate"]')
    gsap.set(plates, { visibility: 'visible' })

    const reveal = gsap.timeline({
      defaults: { ease: 'expo.out' },
      scrollTrigger: { trigger: section, start: 'top 70%', once: true },
    })

    reveal.fromTo(
      plates.map((el) => el.querySelector('.pf-frame')),
      { clipPath: 'inset(0% 0% 100% 0%)' },
      { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.4, stagger: 0.09 },
      0,
    )
    reveal.fromTo(
      plates.map((el) => el.querySelector('.pf-frame img')),
      { scale: 1.22 },
      { scale: 1, duration: 1.8, stagger: 0.09 },
      0,
    )
    reveal.fromTo(
      plates.map((el) => el.querySelector('.pf-meta')),
      { opacity: 0, y: 18 },
      { opacity: 1, y: 0, duration: 1, stagger: 0.09, ease: 'power3.out' },
      0.45,
    )

    // --- Parallax, desktop only ----------------------------------------
    // Each plate's photograph drifts at a slightly different rate, so the row
    // has depth across it as well as within each frame. matchMedia so the
    // tweens are built and reverted with the breakpoint rather than left inert
    // below it — on a phone the row is a scroller and the drift would fight it.
    const mm = gsap.matchMedia()
    mm.add('(min-width: 768px)', () => {
      plates.forEach((plate, i) => {
        const img = plate.querySelector('.pf-frame img')
        if (!img) return
        gsap.fromTo(
          img,
          { yPercent: -3 - (i % 3) },
          {
            yPercent: 3 + (i % 3),
            ease: 'none',
            scrollTrigger: { trigger: section, start: 'top bottom', end: 'bottom top', scrub: true },
          },
        )
      })
    })

    return () => mm.revert()
  })

  return (
    <section
      id="properties"
      ref={root}
      className="pf-section"
      aria-labelledby="properties-heading"
    >
      <div className="mx-auto max-w-[1600px] px-5 md:px-[3.75rem]">
        <div className="grid gap-6 lg:grid-cols-12 lg:items-end lg:gap-8">
          <div className="lg:col-span-7">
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
          <div className="lg:col-span-4 lg:col-start-9">
            <p
              data-pf="rise"
              className="hm-hide text-base leading-relaxed tracking-[0.02em] text-muted"
            >
              {properties.intro}
            </p>
          </div>
        </div>
      </div>

      {/* Full-bleed: the row runs to the viewport edges so the outermost plates
          are cut by the frame rather than stopping short of it, which is what
          makes five read as a portfolio rather than as five things in a box. */}
      <div className="pf-rail-shell">
        <ul className="pf-rail">
          {ALL.map(({ item, place }, index) => (
            <Plate key={item.name} item={item} place={place} index={index} />
          ))}
        </ul>
      </div>
    </section>
  )
}
