import { useEffect, useRef, useState } from 'react'
import { ArrowUpRight } from 'lucide-react'
import './map-frame.css'

/**
 * A Google map, in the site's dark treatment.
 *
 * The same object as the map in the Reem Eleven Location section: the embed
 * recoloured by a filter to sit in the dark page (see map-frame.css), mounted
 * only when it nears the viewport, since it pulls a few hundred kilobytes of
 * Google's script and tiles, and the whole frame a link to the full map.
 *
 * The link is laid over the iframe rather than listening to it: a cross-origin
 * frame cannot be listened to, and its own panning would otherwise swallow the
 * press. The trade is that the embed does not pan in place — deliberate, since
 * one press reaches the real map, with directions, instead of a small tile.
 *
 * Size belongs to the caller; the frame fills whatever box it is given.
 */
export function MapFrame({
  embedUrl,
  linkUrl,
  title,
  linkLabel,
  className = '',
}: {
  embedUrl: string
  linkUrl: string
  /** The iframe's title — what the map shows. */
  title: string
  /** Read out for the overlaid link, e.g. "Open SAAS Dubai Sales Gallery in Google Maps". */
  linkLabel: string
  className?: string
}) {
  const frame = useRef<HTMLDivElement>(null)
  const [mounted, setMounted] = useState(false)
  const [loaded, setLoaded] = useState(false)
  // Google's keyless embed (see lib/map-embed) centres the map on the place, so
  // its pin's tip is the frame's centre. Any other embed gets no pin of ours.
  const centred = /^https:\/\/maps\.google\.com\/maps\?(?:.*&)?q=/.test(embedUrl)

  useEffect(() => {
    const node = frame.current
    if (!node || mounted) return
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) setMounted(true)
      },
      { rootMargin: '400px' },
    )
    observer.observe(node)
    return () => observer.disconnect()
  }, [mounted])

  return (
    <div
      ref={frame}
      className={`loc-map-frame relative overflow-hidden border border-champagne/25 bg-surface ${className}`}
    >
      {mounted && (
        <iframe
          src={embedUrl}
          title={title}
          className="absolute inset-0 h-full w-full border-0"
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          allowFullScreen
          onLoad={() => setLoaded(true)}
        />
      )}

      {/* The red pin, over Google's own. The dark filter recolours everything
          inside the iframe, the pin with it, and a pale pink pin is easy to
          miss; this one sits outside the filter, on the same spot. Drawn once
          the map has loaded, so it never floats over an empty frame. */}
      {centred && (
        <svg
          aria-hidden="true"
          viewBox="0 0 28 42"
          className="map-pin pointer-events-none absolute left-1/2 top-1/2 z-[5]"
          data-shown={loaded ? 'true' : 'false'}
        >
          <path
            d="M14 .5C6.5.5.5 6.4.5 13.8c0 10 13.5 27.5 13.5 27.5s13.5-17.5 13.5-27.5C27.5 6.4 21.5.5 14 .5Z"
            fill="#EA4335"
            stroke="#B31412"
          />
          <circle cx="14" cy="14" r="4.75" fill="#B31412" />
        </svg>
      )}

      <a
        href={linkUrl}
        target="_blank"
        rel="noreferrer"
        className="loc-map-open group absolute inset-0 z-10 block focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-[-2px] focus-visible:outline-champagne"
      >
        <span className="sr-only">{linkLabel}, in a new tab</span>
        {/* Quiet until the frame is hovered, so the map is a map first and a
            button second. */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 flex items-center justify-center gap-2 bg-gradient-to-t from-bg/95 via-bg/70 to-transparent pb-5 pt-12 text-[11px] uppercase tracking-[0.22em] text-champagne opacity-0 transition-opacity duration-500 ease-out group-hover:opacity-100 group-focus-visible:opacity-100"
        >
          Open in Google Maps
          <ArrowUpRight size={14} strokeWidth={1.25} />
        </span>
      </a>

      {/* Vignette and inner hairline, out of the pointer's way. */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-bg/60 via-transparent to-bg/25"
      />
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 ring-1 ring-inset ring-white/5" />
    </div>
  )
}
