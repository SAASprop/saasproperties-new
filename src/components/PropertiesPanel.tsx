import { ArrowUpRight } from 'lucide-react'
import { COMPANY, type PropertyItem } from '../lib/company'
import { Link } from './Link'
import './properties-panel.css'

const { properties } = COMPANY

/**
 * The Properties popover.
 *
 * Grouped by emirate, because that is the first thing a buyer sorts on — and
 * with five properties across two cities an ungrouped list would read as a
 * jumble. Each row is a thumbnail and a name; there is no status and no blurb,
 * so the panel stays a way of getting somewhere rather than a page of its own.
 *
 * Rendered by the Navbar, which owns whether it is open — hover with intent on
 * desktop, an expander inside the overlay on a phone. This component is only
 * the contents, so both cases share it and cannot drift apart.
 */
function Row({ item, onNavigate }: { item: PropertyItem; onNavigate?: () => void }) {
  const inner = (
    <>
      {/* A thumbnail, not a hero. At this size the photograph is a cue for
          recognising the building; the name does the naming. */}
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

      <span className="pp-name font-display">{item.name}</span>

      {item.href && (
        <ArrowUpRight size={15} strokeWidth={1.25} aria-hidden="true" className="pp-arrow" />
      )}
    </>
  )

  return (
    <li className="pp-item" data-linked={item.href ? 'true' : 'false'}>
      {item.href ? (
        <Link to={item.href} className="pp-row" onNavigate={onNavigate}>
          {inner}
        </Link>
      ) : (
        // No href, so not an anchor: a link that goes nowhere is worse for a
        // keyboard visitor than plain content.
        <span className="pp-row">{inner}</span>
      )}
    </li>
  )
}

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
      {properties.groups.map((group) => (
        <section key={group.place} className="pp-group">
          <h3 className="pp-place">{group.place}</h3>
          <ul className="pp-list">
            {group.items.map((item) => (
              <Row key={item.name} item={item} onNavigate={onNavigate} />
            ))}
          </ul>
        </section>
      ))}

      {/* The way to the whole portfolio, set apart from the rows above it. */}
      <a href="#properties" className="pp-all" onClick={onNavigate}>
        View all properties
        <ArrowUpRight size={13} strokeWidth={1.25} aria-hidden="true" />
      </a>
    </div>
  )
}
