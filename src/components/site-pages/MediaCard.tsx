import { ArrowRight, ArrowUpRight } from 'lucide-react'
import { cardImage, formatDate, type MediaItem } from '../../lib/media'
import { Link } from '../Link'

/**
 * One post or one article. A blog post opens here; press coverage opens the
 * publication's own page in a new tab, and says so.
 */
/**
 * `rise`: revealed on scroll by the section's useRise. Otherwise the card fades
 * in on its own as it mounts.
 */
export function MediaCard({ item, rise = true }: { item: MediaItem; rise?: boolean }) {
  const src = cardImage(item.image)
  const external = item.kind === 'news'
  return (
    <Link to={item.to} className={`sp-card ${rise ? 'sp-hide' : 'sp-card-in'}`} {...(rise ? { 'data-sp': 'rise' } : {})}>
      <div className="sp-plate">
        {src && <img src={src} alt="" loading="lazy" decoding="async" />}
      </div>
      <p className="sp-card-meta">
        <span className="sp-card-kind">{external ? 'News' : 'Blog'}</span>
        {item.source && <span>{item.source}</span>}
        <time dateTime={item.date}>{formatDate(item.date)}</time>
      </p>
      <h3 className="sp-card-title font-display">{item.title}</h3>
      {item.description && <p className="sp-card-desc">{item.description}</p>}
      <span className="sp-card-more">
        {external ? 'Read the article' : 'Read more'}
        {external ? (
          <ArrowUpRight size={12} strokeWidth={1.5} aria-hidden="true" />
        ) : (
          <ArrowRight size={12} strokeWidth={1.5} aria-hidden="true" />
        )}
        {external && <span className="sr-only"> (opens in a new tab)</span>}
      </span>
    </Link>
  )
}
