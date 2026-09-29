import { useRef } from 'react'
import gsap from 'gsap'
import { ArrowUpRight } from 'lucide-react'
import { CONTACT_PAGE, type Gallery } from '../../lib/contact-page'
import { scrollToId } from '../../lib/router'
import { useSectionReveal } from '../../lib/useSectionReveal'
import { MapFrame } from '../MapFrame'
import { Hours } from './Hours'
import './styles.css'
import '../forms/forms.css'

const { locations, maps } = CONTACT_PAGE

const pad = (n: number) => String(n).padStart(2, '0')

/**
 * Our Locations — the two sales galleries.
 *
 * Each is laid out identically, in the same order — map, name, address,
 * phone, email, hours, then the two ways out to Google — so the pair can be
 * read across as well as down. Side by side on a wide screen; stacked on a
 * phone, with a two-word switch at the top that jumps straight to either.
 *
 * The maps are the site's dark map frame, the same as on the Reem Eleven page,
 * so they sit in the page rather than on it.
 */
export function Locations() {
  const root = useRef<HTMLElement>(null)

  useSectionReveal(root, (section) => {
    const all = (sel: string) => gsap.utils.toArray<HTMLElement>(sel, section)
    all('[data-cp="rise"]').forEach((el, i) => {
      gsap.set(el, { visibility: 'visible' })
      gsap.from(el, {
        opacity: 0,
        y: 28,
        duration: 1.1,
        delay: (i % 3) * 0.08,
        ease: 'power3.out',
        scrollTrigger: { trigger: el, start: 'top 90%', once: true },
      })
    })
    // The maps uncover from their foot, the site's one gesture for a plate.
    all('[data-cp="map"]').forEach((el) => {
      gsap.set(el, { visibility: 'visible' })
      gsap.fromTo(
        el,
        { clipPath: 'inset(0% 0% 100% 0%)' },
        {
          clipPath: 'inset(0% 0% 0% 0%)',
          duration: 1.4,
          ease: 'expo.out',
          clearProps: 'clipPath',
          scrollTrigger: { trigger: el, start: 'top 85%', once: true },
        },
      )
    })
  })

  return (
    <section id="locations" ref={root} className="cp-section cp-locations full-bleed" aria-labelledby="cp-locations-heading">
      <div className="mx-auto max-w-[1600px] px-5 md:px-[3.75rem]">
        <div className="cp-sec-head">
          <div>
            <p data-cp="rise" className="cp-hide eyebrow">
              {locations.caption}
            </p>
            <h2 id="cp-locations-heading" data-cp="rise" className="cp-hide cp-heading font-display">
              {locations.heading}
            </h2>
          </div>
          <p data-cp="rise" className="cp-hide cp-intro cp-sec-intro">
            {locations.intro}
          </p>
        </div>

        {/* Phones only: straight to either gallery. */}
        <nav className="cp-jump" aria-label="Jump to a sales gallery">
          {locations.galleries.map((g) => (
            <button key={g.id} type="button" className="cp-jump-btn" onClick={() => scrollToId(`gallery-${g.id}`)}>
              {g.emirate}
            </button>
          ))}
        </nav>

        <div className="cp-galleries">
          {locations.galleries.map((g, i) => (
            <GalleryPanel key={g.id} gallery={g} index={i} />
          ))}
        </div>
      </div>
    </section>
  )
}

function GalleryPanel({ gallery: g, index }: { gallery: Gallery; index: number }) {
  return (
    <article id={`gallery-${g.id}`} className="cp-gallery" aria-labelledby={`gallery-${g.id}-name`}>
      <div data-cp="map" className="cp-hide">
        <MapFrame
          embedUrl={maps.embed(g.mapQuery)}
          linkUrl={maps.view(g.mapQuery)}
          title={`Map of the ${g.name}`}
          linkLabel={`Open the ${g.name} in Google Maps`}
          className="aspect-[16/10]"
        />
      </div>

      <div data-cp="rise" className="cp-hide cp-gallery-body">
        <p className="cp-gallery-eyebrow">
          <span className="cp-gallery-idx">{pad(index + 1)}</span>
          {g.emirate}
        </p>
        <h3 id={`gallery-${g.id}-name`} className="cp-gallery-name font-display">
          {g.name}
        </h3>

        <dl className="cp-sheet cp-sheet--compact">
          <div className="cp-sheet-row">
            <dt className="cp-sheet-label">Address</dt>
            <dd className="cp-sheet-value">
              <address className="cp-address">{g.address}</address>
            </dd>
          </div>
          <div className="cp-sheet-row">
            <dt className="cp-sheet-label">Phone</dt>
            <dd className="cp-sheet-value">
              <a href={`tel:${g.phone.tel}`} className="cp-link">
                {g.phone.display}
              </a>
            </dd>
          </div>
          <div className="cp-sheet-row">
            <dt className="cp-sheet-label">Email</dt>
            <dd className="cp-sheet-value">
              <a href={`mailto:${g.email}`} className="cp-link">
                {g.email}
              </a>
            </dd>
          </div>
          <div className="cp-sheet-row">
            <dt className="cp-sheet-label">Working hours</dt>
            <dd className="cp-sheet-value">
              <Hours hours={g.hours} />
            </dd>
          </div>
        </dl>

        <div className="cp-actions">
          <a
            href={maps.directions(g.mapQuery)}
            target="_blank"
            rel="noopener noreferrer"
            className="cp-btn"
            aria-label={`Get directions to the ${g.name} (opens Google Maps in a new tab)`}
          >
            Get directions
            <ArrowUpRight size={14} strokeWidth={1.25} aria-hidden="true" />
          </a>
          <a
            href={maps.view(g.mapQuery)}
            target="_blank"
            rel="noopener noreferrer"
            className="fm-textbtn"
            aria-label={`View the ${g.name} on Google Maps (opens in a new tab)`}
          >
            View on Google Maps
            <ArrowUpRight size={13} strokeWidth={1.25} aria-hidden="true" />
          </a>
        </div>
      </div>
    </article>
  )
}
