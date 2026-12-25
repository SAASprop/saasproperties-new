import { useEffect } from 'react'
import { ArrowRight } from 'lucide-react'
import { imageUrl } from '../../lib/cms/sanity'
import { currentPath } from '../../lib/router'
import { ROUTES } from '../../lib/routes'
import { Link } from '../Link'
import './site-pages.css'

/** The live site's 404 photograph: a rooftop pool over Dubai. */
const BACKGROUND = 'image-e7ed92875b469bef9e2a9e65a12ac9ea18c36542-1600x800-webp'

/** Where most people who miss were trying to get to. */
const WAYS_ON = [
  { label: 'Our Projects', to: ROUTES.projects },
  { label: 'About Us', to: ROUTES.about },
  { label: 'Media', to: ROUTES.media },
  { label: 'Contact Us', to: ROUTES.contact },
]

/**
 * A page that does not exist: said plainly, with the address that was asked
 * for, and a way to every main part of the site from here.
 *
 * The build serves this (404.html) with a 404 status and noindex. The robots
 * tag is also set here, for an unknown address reached inside the app, where
 * no server response is involved.
 */
export function NotFoundHero() {
  const path = currentPath()

  useEffect(() => {
    const meta = document.createElement('meta')
    meta.name = 'robots'
    meta.content = 'noindex'
    document.head.appendChild(meta)
    return () => meta.remove()
  }, [])

  return (
    <section className="sp-404" aria-labelledby="sp-404-heading">
      <img
        className="sp-404-bg"
        src={imageUrl(BACKGROUND, { width: 2400 })}
        srcSet={[960, 1600, 2400].map((w) => `${imageUrl(BACKGROUND, { width: w })} ${w}w`).join(', ')}
        sizes="max(100vw, 200vh)"
        alt=""
        fetchPriority="high"
        decoding="async"
      />
      <div className="sp-404-shade" aria-hidden="true" />

      <div className="sp-404-inner mx-auto w-full max-w-[1600px] px-5 md:px-[3.75rem]">
        <p className="eyebrow">Error 404</p>
        <h1 id="sp-404-heading" className="sp-404-title font-display">
          Page not
          <br />
          found
        </h1>
        <p className="sp-404-text">
          Sorry, we couldn&rsquo;t find the page you&rsquo;re looking for. It may have moved when the site was
          rebuilt, or the link may be mistyped.
        </p>
        {path !== '/' && (
          <p className="sp-404-path">
            <span className="sr-only">Address requested: </span>
            {path}
          </p>
        )}

        <div className="sp-404-actions">
          <Link
            to={ROUTES.home}
            className="inline-flex items-center gap-3 border border-champagne bg-champagne px-7 py-4 text-[11px] font-semibold uppercase tracking-[0.25em] text-bg transition-colors duration-300 hover:border-white hover:bg-white"
          >
            Go back home
            <ArrowRight size={14} strokeWidth={1.5} aria-hidden="true" />
          </Link>
          <nav aria-label="Elsewhere on the site">
            <ul className="sp-404-links">
              {WAYS_ON.map((link) => (
                <li key={link.to}>
                  <Link to={link.to}>{link.label}</Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </div>
    </section>
  )
}
