import { lazy } from 'react'
import { PageShell } from '../components/PageShell'
import { ScrollStory } from '../components/scroll-story'
import { LegalDocument } from '../components/site-pages/LegalDocument'
import { SITE_NAV } from '../lib/content'
import { ROUTES } from '../lib/routes'
import { useLegalPage, type LegalPage } from '../lib/site-content'
import { useDocumentTitle } from '../lib/useDocumentTitle'

const FooterOnly = lazy(() => import('../components/FooterOnly'))

/** The Privacy Policy or the Terms and Conditions, as published in Sanity. */
export default function Legal({ which }: { which: LegalPage }) {
  const page = useLegalPage(which)
  useDocumentTitle(page.title)

  return (
    <PageShell
      navLinks={SITE_NAV}
      hero={
        <>
          <ScrollStory content={page.hero} />
          <LegalDocument heading={page.heading} body={page.body} />
        </>
      }
      belowFold={<FooterOnly />}
      contactTo={ROUTES.contact}
    />
  )
}
