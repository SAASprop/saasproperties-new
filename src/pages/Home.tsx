import { lazy } from 'react'
import { PageShell } from '../components/PageShell'
import { WhatsAppButton } from '../components/WhatsAppButton'
import { ScrollStory } from '../components/scroll-story'
import { HOME_NAV } from '../lib/content'
import { useCompany } from '../lib/company'
import { ROUTES } from '../lib/routes'
import { useDocumentTitle } from '../lib/useDocumentTitle'

/** Split at the page, because each page has its own chunk to fetch. */
const HomeBelowFold = lazy(() => import('../components/HomeBelowFold'))

/**
 * The company home page.
 *
 * The hero is the Reem Eleven hero — the same component, not a copy of it, with
 * the house's content passed in. That is what keeps the two pages identical in
 * layout, scrim, type and animation while one says SAAS Properties and the other
 * says Reem Eleven.
 *
 * No project mark in the bar: this is the house, not one of its buildings.
 */
export default function Home() {
  useDocumentTitle('SAAS Properties — Luxury Residences in Abu Dhabi & Dubai')
  const { hero } = useCompany()

  return (
    <PageShell
      navLinks={HOME_NAV}
      hero={<ScrollStory content={hero} />}
      belowFold={<HomeBelowFold />}
      floating={<WhatsAppButton />}
      // Contact Us now leads to its own page, as it does from Our Projects,
      // rather than to the Register Your Interest section further down this
      // one.
      contactTo={ROUTES.contact}
    />
  )
}
