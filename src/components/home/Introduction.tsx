import { Fragment, useRef } from 'react'
import gsap from 'gsap'
import { useCompany } from '../../lib/company'
import { useSectionReveal } from '../../lib/useSectionReveal'
import './styles.css'

/**
 * Who the house is, in two paragraphs and four figures.
 *
 * Typographically this is the property page's Overview section: the same
 * eyebrow, the same mixed-cut display heading with alternating italic clauses,
 * the same muted body at the same measure. It carries no photograph on purpose —
 * the hero above and the timeline below are both image-led, and a third picture
 * here would leave the page with nowhere to breathe.
 *
 * What moves instead is type and line: the heading rises word by word out of
 * its masks and the figures count up into place; the figures carry a light
 * that follows the pointer.
 */
export function Introduction() {
  const { introduction } = useCompany()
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

    // The heading, word by word out of its masks — the hero's gesture, at
    // section scale.
    const heading = section.querySelector<HTMLElement>('[data-hm="heading"]')
    if (heading) {
      gsap.set(heading, { visibility: 'visible' })
      gsap.from(heading.querySelectorAll('[data-hm="word"]'), {
        yPercent: 110,
        duration: 1.1,
        ease: 'power4.out',
        stagger: 0.05,
        scrollTrigger: { trigger: heading, start: 'top 86%', once: true },
      })
    }

    /*
     * The figures, as one timeline off one trigger — the PropertyStats
     * pattern, for the same reason: separate triggers let a number finish
     * counting before its column has appeared.
     */
    const band = section.querySelector<HTMLElement>('[data-hm="figures"]')
    if (!band) return
    const cells = gsap.utils.toArray<HTMLElement>('[data-hm="fig"]', band)
    gsap.set(cells, { visibility: 'visible' })

    const tl = gsap.timeline({
      scrollTrigger: { trigger: band, start: 'top 82%', once: true },
    })

    tl.from(band.querySelectorAll('[data-hm="rule"]'), {
      scaleX: 0,
      transformOrigin: 'left center',
      duration: 1.1,
      ease: 'expo.out',
      stagger: 0.08,
    })
    tl.from(cells, { opacity: 0, y: 36, duration: 1, ease: 'power3.out', stagger: 0.08 }, 0.08)

    cells.forEach((cell, index) => {
      const counter = cell.querySelector<HTMLElement>('[data-count]')
      if (!counter) return
      // Target and start come from the data, not from parsing rendered text,
      // and the start is written only when counting begins — so the real
      // figure stands for anyone who never scrolls this far.
      const to = Number(counter.dataset.count)
      const from = Number(counter.dataset.from ?? 0)
      const suffix = counter.dataset.suffix ?? ''
      if (!Number.isFinite(to) || !Number.isFinite(from)) return
      const proxy = { value: from }
      tl.to(
        proxy,
        {
          value: to,
          duration: 1.8,
          ease: 'power3.out',
          onStart: () => {
            counter.textContent = `${from}${suffix}`
          },
          onUpdate: () => {
            counter.textContent = `${Math.round(proxy.value)}${suffix}`
          },
        },
        0.3 + index * 0.08,
      )
    })
  })

  return (
    <section
      id="about"
      ref={root}
      className="hm-about relative isolate overflow-hidden bg-bg py-24 md:py-28"
      aria-labelledby="about-heading"
    >
      <div aria-hidden="true" className="hm-about-glow" />

      <div className="mx-auto max-w-[1600px] px-5 md:px-[3.75rem]">
        <div className="grid gap-10 lg:grid-cols-12 lg:gap-8">
          <div className="lg:col-span-6">
            <p data-hm="rise" className="hm-hide eyebrow">
              {introduction.caption}
            </p>
            <h2
              id="about-heading"
              data-hm="heading"
              className="hm-hide mt-6 font-display text-3xl uppercase leading-[1.12] tracking-[-0.02em] text-text sm:text-4xl lg:mt-9 lg:text-[2.75rem]"
            >
              {introduction.heading.map((part) => (
                <span key={part.text} className={part.italic ? 'italic text-champagne' : 'not-italic'}>
                  {part.text.split(' ').map((word, index) => (
                    <Fragment key={index}>
                      <span className="hm-word">
                        <span data-hm="word">{word}</span>
                      </span>{' '}
                    </Fragment>
                  ))}
                </span>
              ))}
            </h2>
          </div>

          <div className="flex flex-col gap-6 lg:col-span-5 lg:col-start-8 lg:pt-3">
            {introduction.body.map((paragraph, index) => (
              <p
                key={paragraph}
                data-hm="rise"
                className={`hm-hide hm-para text-base leading-relaxed tracking-[0.02em] text-muted ${index === 0 ? 'hm-para-lead' : ''}`}
              >
                {paragraph}
              </p>
            ))}
          </div>
        </div>

        {/* The figures. A row of four on desktop, two by two on a phone — four
            across at 390px would set each one at a size that reads as fine
            print rather than as a number. */}
        <dl
          data-hm="figures"
          className="hm-figures mt-14 grid grid-cols-2 lg:mt-20 lg:grid-cols-4"
          onPointerMove={(event) => {
            const cell = (event.target as HTMLElement).closest<HTMLElement>('.hm-fig')
            if (!cell) return
            const box = cell.getBoundingClientRect()
            cell.style.setProperty('--hm-x', `${event.clientX - box.left}px`)
            cell.style.setProperty('--hm-y', `${event.clientY - box.top}px`)
          }}
        >
          {introduction.figures.map((figure, index) => (
            <div key={figure.label} data-hm="fig" className="hm-hide hm-fig">
              <span data-hm="rule" aria-hidden="true" className="hm-fig-rule" />
              <dt className="hm-fig-label">
                <span aria-hidden="true" className="hm-fig-index">
                  {String(index + 1).padStart(2, '0')}
                </span>
                {figure.label}
              </dt>
              <dd className="hm-figure-value m-0 mt-6 font-display not-italic text-text">
                <span
                  // Keyed by the value: the count-up writes this span's text
                  // itself, so an edit in the Pages tab gets a fresh span
                  // rather than React updating a text node no longer there.
                  key={figure.value}
                  aria-hidden="true"
                  data-count={figure.count ?? undefined}
                  data-from={figure.from}
                  data-suffix={figure.suffix}
                >
                  {figure.value}
                </span>
                <span className="sr-only">{figure.value}</span>
              </dd>
              <dd className="hm-fig-detail m-0 mt-3">{figure.detail}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  )
}
