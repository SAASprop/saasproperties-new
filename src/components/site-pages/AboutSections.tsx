import { useRef } from 'react'
import { useAboutPage } from '../../lib/site-content'
import { useRise } from './useRise'
import './site-pages.css'

/**
 * About SAAS: the opening account of the company, beside a photograph. Rendered
 * with the hero, since the hero leaves its top in view on arrival.
 */
export function AboutOverview() {
  const { overview } = useAboutPage()
  const root = useRef<HTMLElement>(null)
  useRise(root)

  return (
    <section id="about" ref={root} className="sp-section sp-first" aria-labelledby="sp-about-heading">
      <div className="mx-auto max-w-[1600px] px-5 md:px-[3.75rem]">
        <div className="sp-split">
          <div className="sp-split-copy">
            <p data-sp="rise" className="sp-hide eyebrow">
              {overview.eyebrow}
            </p>
            <h2 id="sp-about-heading" data-sp="rise" className="sp-hide sp-heading font-display">
              {overview.heading}
            </h2>
            {overview.intro.map((paragraph) => (
              <p key={paragraph.slice(0, 32)} data-sp="rise" className="sp-hide sp-lead">
                {paragraph}
              </p>
            ))}
          </div>
          {overview.image && (
            <div data-sp="rise" className="sp-hide sp-split-media">
              <div className="sp-plate">
                <img src={overview.image.src} alt={overview.image.alt} loading="lazy" decoding="async" />
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  )
}

/** Our Mission and Our Vision, side by side on hairlines. */
export function AboutPillars() {
  const { pillars } = useAboutPage()
  const root = useRef<HTMLElement>(null)
  useRise(root)
  if (!pillars.length) return null

  return (
    <section ref={root} className="sp-section sp-section--lifted" aria-label="Our mission and vision">
      <div className="mx-auto max-w-[1600px] px-5 md:px-[3.75rem]">
        <p data-sp="rise" className="sp-hide eyebrow">
          What drives us
        </p>
        <div className="sp-pillars">
          {pillars.map((pillar, i) => (
            <div key={pillar.title} data-sp="rise" className="sp-hide sp-pillar">
              <span className="sp-pillar-num">{String(i + 1).padStart(2, '0')}</span>
              <h3 className="sp-pillar-title font-display">{pillar.title}</h3>
              {pillar.body.map((paragraph) => (
                <p key={paragraph.slice(0, 32)}>{paragraph}</p>
              ))}
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

/** Dedicated To The Exceptional: three photographs, each with its title. */
export function AboutGallery() {
  const { gallery } = useAboutPage()
  const root = useRef<HTMLElement>(null)
  useRise(root)
  if (!gallery.images.length) return null

  return (
    <section ref={root} className="sp-section" aria-labelledby="sp-gallery-heading">
      <div className="mx-auto max-w-[1600px] px-5 md:px-[3.75rem]">
        <p data-sp="rise" className="sp-hide eyebrow">
          Our work
        </p>
        <h2 id="sp-gallery-heading" data-sp="rise" className="sp-hide sp-heading font-display">
          {gallery.title}
        </h2>
        <div className="sp-gallery">
          {gallery.images.map((image) => (
            <figure key={image.src} data-sp="rise" className="sp-hide">
              <div className="sp-plate">
                <img src={image.src} alt={image.alt} loading="lazy" decoding="async" />
              </div>
              <figcaption>{image.title}</figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  )
}
