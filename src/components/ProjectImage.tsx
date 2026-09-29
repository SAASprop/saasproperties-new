import type { PropertyItem } from '../lib/company'
import { SaasLogo } from './SaasLogo'
import './project-image.css'

/**
 * A project's picture — or, where no photography exists yet, a plate.
 *
 * Six of the ten projects have no images. The alternatives were to borrow
 * another building's photograph (which is what Reem Nine and Reem Five used to
 * do, and which a buyer who knows the island will catch) or to leave a grey
 * box. The plate is neither: a field of fine vertical rules that reads as a
 * facade elevation, rising out of the dark, with the house's mark set quietly
 * in it. It says "a SAAS building" without pretending to be a specific one.
 *
 * Fills its parent — size and aspect ratio belong to the caller, so the same
 * component serves the 4:5 portfolio plate and the menu's preview.
 */
export function ProjectImage({
  item,
  loading = 'lazy',
  className = '',
  imgProps,
}: {
  item: PropertyItem
  loading?: 'lazy' | 'eager'
  className?: string
  /** Hooks for the caller's animation — data attributes, mostly. */
  imgProps?: Record<string, string>
}) {
  if (item.image) {
    return (
      <img
        src={item.image.src}
        alt={item.image.alt}
        loading={loading}
        decoding="async"
        width={1400}
        height={1750}
        className={`pi-img ${className}`}
        style={item.image.position ? { objectPosition: item.image.position } : undefined}
        {...imgProps}
      />
    )
  }

  return (
    <span
      className={`pi-plate ${className}`}
      role="img"
      aria-label={`${item.name} — imagery to follow`}
      {...imgProps}
    >
      <span className="pi-plate-rules" aria-hidden="true" />
      <SaasLogo className="pi-plate-mark" aria-hidden="true" />
    </span>
  )
}
