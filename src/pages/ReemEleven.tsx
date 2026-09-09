import { lazy } from 'react'
import { PageShell } from '../components/PageShell'
import { ScrollStory } from '../components/scroll-story'
import { PROPERTY_NAV } from '../lib/content'
import { PROPERTY } from '../lib/property'

/** Split at the page, because each page has its own chunk to fetch. */
const PropertyBelowFold = lazy(() => import('../components/PropertyBelowFold'))

/**
 * The Reem Eleven development.
 *
 * Everything that used to live here — the loader, the bar, the reveal gate, the
 * idle mount, the trigger refresh — moved into PageShell unchanged, so the home
 * page could share it rather than reimplement it. What is left is this page's
 * identity: its hero, its sections, its nav, and the project wordmark that sits
 * on the right of the bar on a project page and nowhere else.
 */
export default function ReemEleven() {
  return (
    <PageShell
      navLinks={PROPERTY_NAV}
      projectMark={{ src: PROPERTY.logo, alt: PROPERTY.name }}
      hero={<ScrollStory />}
      belowFold={<PropertyBelowFold />}
    />
  )
}
