import { useRef } from 'react'
import gsap from 'gsap'
import { COMPANY } from '../../lib/company'
import { useSectionReveal } from '../../lib/useSectionReveal'
import './styles.css'

const { vision } = COMPANY

/**
 * The three things the house will not compromise on.
 *
 * Image-led and alternating, which is the Legacy timeline's arrangement without
 * the rule — running the same composition twice on one page is what makes it
 * read as a house style rather than as two unrelated ideas. The difference is
 * scale: these are wider frames with more copy beside them, and there is no
 * progress line, so the two sections are not mistaken for each other.
 */
export function Vision() {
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

    gsap.utils.toArray<HTMLElement>('[data-hm="tenet"]', section).forEach((tenet) => {
      const frame = tenet.querySelector<HTMLElement>('.hm-tenet-frame')
      const media = tenet.querySelector<HTMLElement>('.hm-tenet-frame img')
      const copy = gsap.utils.toArray<HTMLElement>('[data-hm="line"]', tenet)

      gsap.set(tenet, { visibility: 'visible' })

      const reveal = gsap.timeline({
        defaults: { ease: 'expo.out' },
        scrollTrigger: { trigger: tenet, start: 'top 76%', once: true },
      })

      // Uncovered from the side rather than the foot, so it is distinguishable
      // from the timeline's reveal while using the same technique.
      if (frame) {
        reveal.fromTo(
          frame,
          { clipPath: 'inset(0% 100% 0% 0%)' },
          { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.5 },
          0,
        )
      }
      if (media) reveal.fromTo(media, { scale: 1.16 }, { scale: 1, duration: 1.9 }, 0)

      reveal.fromTo(
        copy,
        { opacity: 0, y: 24 },
        { opacity: 1, y: 0, duration: 1, stagger: 0.09, ease: 'power3.out' },
        0.3,
      )
    })

    // Parallax on the frames, desktop only — on a phone they are close to full
    // width and the drift buys nothing for the scroll-linked cost.
    const mm = gsap.matchMedia()
    mm.add('(min-width: 1024px)', () => {
      gsap.utils.toArray<HTMLElement>('.hm-tenet-frame img', section).forEach((el) => {
        gsap.fromTo(
          el,
          { yPercent: -3.5 },
          {
            yPercent: 3.5,
            ease: 'none',
            scrollTrigger: {
              trigger: el.closest('[data-hm="tenet"]'),
              start: 'top bottom',
              end: 'bottom top',
              scrub: true,
            },
          },
        )
      })
    })

    return () => mm.revert()
  })

  return (
    <section
      id="philosophy"
      ref={root}
      className="bg-bg py-24 md:py-32 lg:py-40"
      aria-labelledby="philosophy-heading"
    >
      <div className="mx-auto max-w-[1600px] px-5 md:px-[3.75rem]">
        <div className="lg:max-w-[60%]">
          <p data-hm="rise" className="hm-hide eyebrow">
            {vision.caption}
          </p>
          <h2
            id="philosophy-heading"
            data-hm="rise"
            className="hm-hide mt-6 font-display text-3xl uppercase leading-[1.08] tracking-[-0.02em] text-text sm:text-4xl lg:mt-8 lg:text-[3rem]"
          >
            {vision.heading}
          </h2>
        </div>

        <div className="mt-16 flex flex-col gap-16 lg:mt-24 lg:gap-24">
          {vision.tenets.map((tenet, index) => (
            <article
              key={tenet.title}
              data-hm="tenet"
              className="hm-tenet hm-hide grid items-center gap-8 lg:grid-cols-2 lg:gap-[clamp(3rem,7vw,7rem)]"
            >
              <figure className="hm-tenet-figure m-0 min-w-0">
                <span className="hm-tenet-frame">
                  <img
                    src={tenet.image.src}
                    alt={tenet.image.alt}
                    loading="lazy"
                    decoding="async"
                    width={1600}
                    height={1067}
                  />
                </span>
              </figure>

              <div className="hm-tenet-copy min-w-0">
                <p
                  data-hm="line"
                  className="text-[11px] uppercase tracking-[0.24em] text-champagne"
                >
                  {String(index + 1).padStart(2, '0')}
                </p>
                <h3
                  data-hm="line"
                  className="mt-5 font-display text-2xl not-italic leading-[1.1] tracking-[-0.02em] text-text sm:text-3xl lg:text-[2.25rem]"
                >
                  {tenet.title}
                </h3>
                <p
                  data-hm="line"
                  className="mt-5 max-w-[44ch] text-base leading-[1.75] tracking-[0.01em] text-muted"
                >
                  {tenet.body}
                </p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}
