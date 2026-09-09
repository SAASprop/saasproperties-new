import { useRef } from 'react'
import gsap from 'gsap'
import { COMPANY } from '../../lib/company'
import { useSectionReveal } from '../../lib/useSectionReveal'
import './styles.css'

const { introduction } = COMPANY

/**
 * Who the house is, in two paragraphs and four figures.
 *
 * Typographically this is the property page's Overview section: the same
 * eyebrow, the same mixed-cut display heading with alternating italic clauses,
 * the same muted body at the same measure. It carries no photograph on purpose —
 * the hero above and the timeline below are both image-led, and a third picture
 * here would leave the page with nowhere to breathe.
 */
export function Introduction() {
  const root = useRef<HTMLElement>(null)

  useSectionReveal(root, (section) => {
    gsap.utils.toArray<HTMLElement>('[data-hm="rise"]', section).forEach((el) => {
      gsap.set(el, { visibility: 'visible' })
      gsap.from(el, {
        opacity: 0,
        y: 34,
        duration: 1.2,
        ease: 'power3.out',
        scrollTrigger: { trigger: el, start: 'top 88%', once: true },
      })
    })

    // The figures come in together but staggered, and the hairline above the row
    // draws out from its left edge — the same rule treatment the location
    // highlights use.
    const rules = gsap.utils.toArray<HTMLElement>('[data-hm="rule"]', section)
    if (rules.length) {
      gsap.set(rules, { transformOrigin: 'left center' })
      gsap.from(rules, {
        scaleX: 0,
        duration: 1.1,
        stagger: 0.07,
        ease: 'expo.out',
        scrollTrigger: { trigger: rules[0], start: 'top 92%', once: true },
      })
    }
  })

  return (
    <section
      id="about"
      ref={root}
      className="bg-bg py-24 md:py-32 lg:py-40"
      aria-labelledby="about-heading"
    >
      <div className="mx-auto max-w-[1600px] px-5 md:px-[3.75rem]">
        <div className="grid gap-10 lg:grid-cols-12 lg:gap-8">
          <div className="lg:col-span-6">
            <p data-hm="rise" className="hm-hide eyebrow">
              {introduction.caption}
            </p>
            <h2
              id="about-heading"
              data-hm="rise"
              className="hm-hide mt-6 font-display text-3xl uppercase leading-[1.12] tracking-[-0.02em] text-text sm:text-4xl lg:mt-9 lg:text-[2.75rem]"
            >
              {introduction.heading.map((part) => (
                <span key={part.text} className={part.italic ? 'italic' : 'not-italic'}>
                  {part.text}{' '}
                </span>
              ))}
            </h2>
          </div>

          <div className="flex flex-col gap-6 lg:col-span-5 lg:col-start-8 lg:pt-3">
            {introduction.body.map((paragraph) => (
              <p
                key={paragraph}
                data-hm="rise"
                className="hm-hide text-base leading-relaxed tracking-[0.02em] text-muted"
              >
                {paragraph}
              </p>
            ))}
          </div>
        </div>

        {/* The figures. A row of four on desktop, two by two on a phone — four
            across at 390px would set each one at a size that reads as fine
            print rather than as a number. */}
        <dl className="mt-16 grid grid-cols-2 gap-x-8 gap-y-10 lg:mt-24 lg:grid-cols-4">
          {introduction.figures.map((figure) => (
            <div key={figure.label}>
              <span
                data-hm="rule"
                aria-hidden="true"
                className="block h-px w-full bg-gradient-to-r from-champagne/50 to-champagne/5"
              />
              <dd
                data-hm="rise"
                className="hm-hide hm-figure-value mt-5 font-display not-italic text-text"
              >
                {figure.value}
              </dd>
              <dt
                data-hm="rise"
                className="hm-hide mt-3 text-[11px] uppercase tracking-[0.22em] text-muted"
              >
                {figure.label}
              </dt>
            </div>
          ))}
        </dl>
      </div>
    </section>
  )
}
