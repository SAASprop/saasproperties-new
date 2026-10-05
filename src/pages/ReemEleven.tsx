import { lazy } from 'react'
import { PageShell } from '../components/PageShell'
import { ScrollStory } from '../components/scroll-story'
import { PROPERTY_NAV, PROPERTY_SITE_NAV } from '../lib/content'
import { PROPERTY } from '../lib/property'
import { ROUTES } from '../lib/routes'
import { useDocumentTitle } from '../lib/useDocumentTitle'

/** Split at the page, because each page has its own chunk to fetch. */
const PropertyBelowFold = lazy(() => import('../components/PropertyBelowFold'))

/**
 * The Reem Eleven development.
 *
 * Everything that used to live here — the loader, the bar, the reveal gate, the
 * idle mount, the trigger refresh — moved into PageShell unchanged, so the home
 * page could share it rather than reimplement it. What is left is this page's
 * identity: its hero, its sections, and its navigation.
 *
 * The bar is the site's own, as on every other page, so the way home is where
 * the visitor left it; Contact Us goes to the Contact Us page, as it does
 * everywhere. This page's sections, its wordmark and its enquiry live in the
 * project bar beneath.
 */
export default function ReemEleven() {
  useDocumentTitle(`${PROPERTY.name} — SAAS Properties`)

  return (
    <PageShell
      navLinks={PROPERTY_SITE_NAV}
      contactTo={ROUTES.contact}
      projectNav={{
        name: PROPERTY.name,
        mark: { src: PROPERTY.logo, alt: PROPERTY.name },
        links: PROPERTY_NAV,
        cta: { label: 'Register Interest', id: 'contact' },
      }}
      hero={<ScrollStory />}
      belowFold={<PropertyBelowFold />}
    />
  )
}
