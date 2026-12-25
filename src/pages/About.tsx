import { lazy } from 'react'
import { PageShell } from '../components/PageShell'
import { ScrollStory } from '../components/scroll-story'
import { AboutOverview } from '../components/site-pages/AboutSections'
import { ABOUT_NAV } from '../lib/content'
import { ROUTES } from '../lib/routes'
import { useAboutPage } from '../lib/site-content'
import { useDocumentTitle } from '../lib/useDocumentTitle'

const AboutBelowFold = lazy(() => import('../components/AboutBelowFold'))

/**
 * About Us — the company, from the live site's Sanity copy: who SAAS is, its
 * mission and vision, its work, and its record on Reem Island.
 */
export default function About() {
  const page = useAboutPage()
  useDocumentTitle(page.title)

  return (
    <PageShell
      navLinks={ABOUT_NAV}
      hero={
        <>
          <ScrollStory content={page.hero} />
          <AboutOverview />
        </>
      }
      belowFold={<AboutBelowFold />}
      contactTo={ROUTES.contact}
    />
  )
}
