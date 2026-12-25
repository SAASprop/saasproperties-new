import type { OpeningHours } from '../../lib/contact-page'

/**
 * Opening hours as a two-column list — the days, then the time — so every
 * listing on the page lines up the same way and two galleries can be compared
 * row against row.
 */
export function Hours({ hours }: { hours: readonly OpeningHours[] }) {
  return (
    <ul className="cp-hours">
      {hours.map((row) => (
        <li key={row.days} className="cp-hours-row">
          <span className="cp-hours-days">{row.days}</span>
          <span className="cp-hours-time">
            {row.opens}
            {/* Hours written in Sanity as one span of text ("By appointment")
                have no closing time to set after a dash. */}
            {row.closes && (
              <>
                <span aria-hidden="true"> – </span>
                <span className="sr-only"> to </span>
                {row.closes}
              </>
            )}
          </span>
        </li>
      ))}
    </ul>
  )
}
