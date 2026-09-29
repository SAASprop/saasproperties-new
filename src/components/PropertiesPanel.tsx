import { useState } from 'react'
import { ArrowUpRight } from 'lucide-react'
import { COMPANY, type PropertyItem } from '../lib/company'
import { currentPath, href, navigate, scrollToId } from '../lib/router'
import { ROUTES } from '../lib/routes'
import { Link } from './Link'
import { ProjectImage } from './ProjectImage'
import './properties-panel.css'

const { properties } = COMPANY

/** Every project in menu order, numbered once so the index runs across both groups. */
const ALL = properties.groups.flatMap((group) =>
  group.items.map((item) => ({ item, place: group.place })),
)
const numberOf = new Map(ALL.map(({ item }, i) => [item, String(i + 1).padStart(2, '0')]))

/** What the preview shows before anything is hovered: the one project with a page. */
const FEATURED = ALL.find(({ item }) => item.href) ?? ALL[0]

const pad = (n: number) => String(n).padStart(2, '0')

/**
 * The Our Projects menu.
 *
 * Ten projects is too many for a column of thumbnails — at that count the
 * pictures stop helping anyone find anything and the menu becomes a page. So it
 * is laid out the way a developer's brochure index is: names in a numbered list,
 * grouped by emirate, with one large preview beside them that follows the
 * pointer. The list is for finding; the picture is for recognising. Each does
 * one job.
 *
 * Only a project with a page is a link. The rest still preview on hover, since
 * seeing the building is useful whether or not there is more to read, but they
 * are plain text to the keyboard and to a screen reader — a link that goes
 * nowhere is worse than no link.
 *
 * Rendered by the Navbar, which owns whether it is open. `pop` is the desktop
 * popover; `sheet` is the same list inside the mobile overlay, without the
 * preview, which has no pointer to follow there.
 */
export function PropertiesPanel({
  onNavigate,
  variant,
}: {
  /** Closes the bar's menu before the route changes. */
  onNavigate?: () => void
  variant: 'pop' | 'sheet'
}) {
  const [active, setActive] = useState(FEATURED)
  const withPreview = variant === 'pop'

  const preview = (
    <>
      {/* Every image is stacked and cross-faded rather than swapped, so a
          change of hover never shows a blank frame while the next decodes. */}
      <span className="pp-preview-frame">
        {ALL.map((entry) => (
          <span
            key={entry.item.name}
            className="pp-preview-layer"
            // Compared by item, not by entry: the row hands setActive a fresh
            // { item, place } each hover, so the entry objects never match.
            data-active={entry.item === active.item ? 'true' : 'false'}
          >
            <ProjectImage item={entry.item} />
          </span>
        ))}
      </span>
      <span className="pp-preview-caption">
        <span className="pp-preview-place">{active.place}</span>
        <span className="pp-preview-name font-display">{active.item.name}</span>
        {/* Always in the layout, hidden where there is no page. Without the
            reserved line the panel grew and shrank by a row as the pointer
            moved between Reem Eleven and its neighbours. */}
        <span className="pp-preview-cta" data-hidden={active.item.href ? 'false' : 'true'}>
          View project
          <ArrowUpRight size={12} strokeWidth={1.25} aria-hidden="true" />
        </span>
      </span>
    </>
  )

  return (
    <div className="pp" data-variant={variant}>
      <div className="pp-body">
        {withPreview &&
          (active.item.href ? (
            // The picture is a way in too, when there is somewhere to go. Out of
            // the tab order: the row link beside it is the same destination.
            <Link to={active.item.href} className="pp-preview" onNavigate={onNavigate} tabIndex={-1}>
              {preview}
            </Link>
          ) : (
            <div className="pp-preview" aria-hidden="true">
              {preview}
            </div>
          ))}

        <div className="pp-groups">
          {properties.groups.map((group) => (
            <section key={group.place} className="pp-group" aria-label={group.place}>
              <h3 className="pp-place">
                {group.place}
                <span className="pp-count">{pad(group.items.length)}</span>
              </h3>
              <ul className="pp-list">
                {group.items.map((item) => (
                  <Row
                    key={item.name}
                    item={item}
                    index={numberOf.get(item) ?? ''}
                    onNavigate={onNavigate}
                    onPreview={withPreview ? () => setActive({ item, place: group.place }) : undefined}
                  />
                ))}
              </ul>
            </section>
          ))}
        </div>
      </div>

      <div className="pp-foot">
        <span className="pp-summary">
          {ALL.length} projects · {properties.groups.length} emirates
        </span>
        {/* The Our Projects page. A real href, so it opens in a new tab or
            copies like any link; a plain click stays in the app. On that page
            already, it scrolls to the grid instead of reloading it. */}
        <a
          href={href(ROUTES.projects)}
          className="pp-all"
          onClick={(event) => {
            if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
            event.preventDefault()
            onNavigate?.()
            if (currentPath() === ROUTES.projects) scrollToId('projects')
            else navigate(ROUTES.projects)
          }}
        >
          View all projects
          <ArrowUpRight size={13} strokeWidth={1.25} aria-hidden="true" />
        </a>
      </div>
    </div>
  )
}

function Row({
  item,
  index,
  onNavigate,
  onPreview,
}: {
  item: PropertyItem
  index: string
  onNavigate?: () => void
  onPreview?: () => void
}) {
  const inner = (
    <>
      <span className="pp-idx" aria-hidden="true">
        {index}
      </span>
      <span className="pp-name font-display">{item.name}</span>
      {item.href && (
        <ArrowUpRight size={14} strokeWidth={1.25} aria-hidden="true" className="pp-arrow" />
      )}
    </>
  )

  return (
    <li
      className="pp-item"
      data-linked={item.href ? 'true' : 'false'}
      onPointerEnter={onPreview}
    >
      {item.href ? (
        <Link to={item.href} className="pp-row" onNavigate={onNavigate} onFocus={onPreview}>
          {inner}
        </Link>
      ) : (
        <span className="pp-row">{inner}</span>
      )}
    </li>
  )
}
