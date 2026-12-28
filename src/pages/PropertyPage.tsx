import { lazy } from 'react'
import { PageShell } from '../components/PageShell'
import { ScrollStory, type HeroContent } from '../components/scroll-story'
import { WhatsAppButton } from '../components/WhatsAppButton'
import { PROPERTY_SITE_NAV } from '../lib/content'
import { propertyNav, type Property } from '../lib/property'
import { propertyByPath } from '../lib/properties'
import { PropertyContext } from '../lib/property-context'
import { ROUTES } from '../lib/routes'
import { useDocumentTitle } from '../lib/useDocumentTitle'
import { useLive } from '../lib/live'

/** Split at the page, because each page has its own chunk to fetch. */
const PropertyBelowFold = lazy(() => import('../components/PropertyBelowFold'))

function heroOf(property: Property): HeroContent {
  return {
    eyebrow: property.eyebrow,
    place: property.place,
    displayLines: property.displayLines,
    name: property.name,
    summary: property.summary,
    scrollHint: property.scrollHint,
    media: property.primaryMedia,
  }
}

/**
 * One development's page. Every property renders through this; what differs is
 * only the data, and the sections a property has nothing for are left out (see
 * `sectionsOf` in lib/property).
 *
 * The bar is the site's own, as on every other page, so the way home is where
 * the visitor left it; Contact Us goes to the Contact Us page, as it does
 * everywhere. This page's sections, its wordmark and its enquiry live in the
 * project bar beneath.
 */
export default function PropertyPage({ path }: { path: string }) {
  const property = propertyByPath(path)
  // The router only sends paths from the same Sanity index, so this is a build
  // that has drifted from its snapshots, not a visitor's typo.
  if (!property) throw new Error(`PropertyPage: no property at ${path}`)

  // In the Studio's Pages tab, the editor's drafts, live; everywhere else the
  // saved content.
  const live = useLive()
  if (live) return <live.Property property={property}>{(draft) => <PropertyView property={draft} />}</live.Property>
  return <PropertyView property={property} />
}

function PropertyView({ property }: { property: Property }) {
  useDocumentTitle(`${property.name} — SAAS Properties`)

  return (
    <PropertyContext value={property}>
      <PageShell
        navLinks={PROPERTY_SITE_NAV}
        contactTo={ROUTES.contact}
        projectNav={{
          name: property.name,
          mark: { src: property.logo, alt: property.name },
          links: propertyNav(property),
          cta: { label: 'Register Interest', id: 'contact' },
        }}
        hero={<ScrollStory content={heroOf(property)} />}
        belowFold={<PropertyBelowFold />}
        floating={<WhatsAppButton />}
      />
    </PropertyContext>
  )
}
