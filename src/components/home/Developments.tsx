import { useRef } from 'react'
import gsap from 'gsap'
import { ArrowUpRight } from 'lucide-react'
import { COMPANY, type Development } from '../../lib/company'
import { Link } from '../Link'
import { useSectionReveal } from '../../lib/useSectionReveal'
import './styles.css'

const { developments } = COMPANY

/**
 * One development.
 *
 * A card with a page is an anchor; one without is a plain article. That is the
 * distinction that matters for a keyboard visitor — an anchor with no href is
 * not focusable and announces as a link that does nothing — and it is why the
 * unlinked ones also lose the arrow and the hover.
 */
function DevelopmentCard({ item }: { item: Development }) {
  const body = (
    <>
      <span className="hm-dev-frame">
        <img
          src={item.image.src}
          alt={item.image.alt}
          loading="lazy"
          decoding="async"
          width={1600}
          height={2000}
        />
        {/* The status sits on the photograph, which is where a visitor looks
            first — and it is the one thing that distinguishes a tower that can
            be bought from one that cannot. */}
        <span className="absolute left-5 top-5 border border-white/25 bg-bg/45 px-3 py-1.5 text-[10px] uppercase tracking-[0.2em] text-text backdrop-blur-sm">
          {item.status}
        </span>
      </span>

      <span className="mt-6 flex items-start justify-between gap-4">
        <span className="block">
          <span className="block font-display text-2xl not-italic leading-tight text-text sm:text-[1.75rem]">
            {item.name}
          </span>
          <span className="mt-2.5 block text-[11px] uppercase tracking-[0.2em] text-champagne">
            {item.place}
          </span>
        </span>

        {item.href && (
          <ArrowUpRight
            size={20}
            strokeWidth={1.25}
            aria-hidden="true"
            className="mt-1 shrink-0 text-muted transition-all duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-champagne"
          />
        )}
      </span>

      <span className="mt-4 block max-w-[36ch] text-sm leading-relaxed text-muted">
        {item.blurb}
      </span>
    </>
  )

  const shared = 'hm-dev hm-hide group block'

  return item.href ? (
    <Link to={item.href} data-hm="card" data-linked="true" className={shared}>
      {body}
    </Link>
  ) : (
    <article data-hm="card" data-linked="false" className={shared}>
      {body}
    </article>
  )
}

/**
 * The portfolio.
 *
 * Three abreast on desktop, one per row on a phone — not a shrunken grid: at
 * 390px a three-column row would put each photograph at about 100px wide, which
 * is a thumbnail, and the whole point of the section is the photography.
 */
export function Developments() {
  const root = useRef<HTMLElement>(null)

  useSectionReveal(root, (section) => {
    gsap.utils.toArray<HTMLElement>('[data-hm="rise"]', section).forEach((el) => {
      gsap.set(el, { visibility: 'visible' })
      gsap.from(el, {
        opacity: 0,
        y: 32,
        duration: 1.2,
        ease: 'power3.out',
        scrollTrigger: { trigger: el, start: 'top 88%', once: true },
      })
    })

    // The cards arrive as a set, staggered left to right. Batched so a row
    // further down the grid still animates when it is reached rather than
    // having played out above the fold.
    const cards = gsap.utils.toArray<HTMLElement>('[data-hm="card"]', section)
    gsap.set(cards, { visibility: 'visible' })
    gsap.from(cards, {
      opacity: 0,
      y: 48,
      duration: 1.3,
      stagger: 0.12,
      ease: 'expo.out',
      scrollTrigger: { trigger: section, start: 'top 72%', once: true },
    })
  })

  return (
    <section
      id="developments"
      ref={root}
      className="bg-bg py-24 md:py-32 lg:py-40"
      aria-labelledby="developments-heading"
    >
      <div className="mx-auto max-w-[1600px] px-5 md:px-[3.75rem]">
        <div className="grid gap-8 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <p data-hm="rise" className="hm-hide eyebrow">
              {developments.caption}
            </p>
            <h2
              id="developments-heading"
              data-hm="rise"
              className="hm-hide mt-6 font-display text-3xl uppercase leading-[1.08] tracking-[-0.02em] text-text sm:text-4xl lg:mt-8 lg:text-[3rem]"
            >
              {developments.heading}
            </h2>
          </div>
          <div className="lg:col-span-4 lg:col-start-9">
            <p
              data-hm="rise"
              className="hm-hide text-base leading-relaxed tracking-[0.02em] text-muted"
            >
              {developments.intro}
            </p>
          </div>
        </div>

        <div className="mt-14 grid gap-x-8 gap-y-14 md:grid-cols-2 lg:mt-20 lg:grid-cols-3">
          {developments.items.map((item) => (
            <DevelopmentCard key={item.name} item={item} />
          ))}
        </div>
      </div>
    </section>
  )
}
