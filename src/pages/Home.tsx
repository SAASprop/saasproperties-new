import { lazy } from 'react'
import { PageShell } from '../components/PageShell'
import { ScrollStory } from '../components/scroll-story'
import { HOME_NAV } from '../lib/content'
import { COMPANY } from '../lib/company'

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
  return (
    <PageShell
      navLinks={HOME_NAV}
      hero={<ScrollStory content={COMPANY.hero} />}
      belowFold={<HomeBelowFold />}
    />
  )
}
