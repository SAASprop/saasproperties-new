import { ArrowUpRight } from 'lucide-react'
import { COMPANY } from '../lib/company'
import { Link } from './Link'
import './properties-panel.css'

const { developments } = COMPANY

/**
 * The Properties panel.
 *
 * An editorial spread rather than a list of links: one large plate per
 * development, its name set in the display face, a line of copy, and the status
 * that says whether it can be bought. At three entries it reads as a portfolio;
 * the grid takes more without changing.
 *
 * Rendered by the Navbar, which owns whether it is open — hover with intent on
 * desktop, an expander inside the overlay on a phone. This component is only
 * the contents, so both cases share it.
 */
export function PropertiesPanel({
  onNavigate,
  variant,
}: {
  /** Closes the bar's menu before the route changes. */
  onNavigate?: () => void
  /** `pop` is the compact desktop popover; `sheet` is the mobile overlay. */
  variant: 'pop' | 'sheet'
}) {
  return (
    <div className="pp" data-variant={variant}>
      <p className="pp-label">{developments.caption}</p>

      <ul className="pp-list">
        {developments.items.map((item) => {
          const inner = (
            <>
              {/* A thumbnail, not a hero. At this size the photograph is a cue
                  for recognising the building, and the name does the naming. */}
              <span className="pp-thumb">
                <img
                  src={item.image.src}
                  alt=""
                  aria-hidden="true"
                  loading="lazy"
                  decoding="async"
                  width={320}
                  height={240}
                />
              </span>

              <span className="pp-text">
                <span className="pp-name font-display">{item.name}</span>
                <span className="pp-status">{item.status}</span>
              </span>

              {item.href && (
                <ArrowUpRight
                  size={15}
                  strokeWidth={1.25}
                  aria-hidden="true"
                  className="pp-arrow"
                />
              )}
            </>
          )

          return (
            <li key={item.name} className="pp-item" data-linked={item.href ? 'true' : 'false'}>
              {item.href ? (
                <Link to={item.href} className="pp-row" onNavigate={onNavigate}>
                  {inner}
                </Link>
              ) : (
                // No href, so not an anchor: a link that goes nowhere is worse
                // for a keyboard visitor than plain content.
                <span className="pp-row">{inner}</span>
              )}
            </li>
          )
        })}
      </ul>

      {/* The way to the whole portfolio, set apart from the rows above it. */}
      <a href="#developments" className="pp-all" onClick={onNavigate}>
        View all developments
        <ArrowUpRight size={13} strokeWidth={1.25} aria-hidden="true" />
      </a>
    </div>
  )
}
