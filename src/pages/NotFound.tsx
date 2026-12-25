import { lazy } from 'react'
import { PageShell } from '../components/PageShell'
import { NotFoundHero } from '../components/site-pages/NotFoundHero'
import { SITE_NAV } from '../lib/content'
import { ROUTES } from '../lib/routes'
import { useDocumentTitle } from '../lib/useDocumentTitle'

const FooterOnly = lazy(() => import('../components/FooterOnly'))

/** Any address the site does not have. */
export default function NotFound() {
  useDocumentTitle('Page not found | SAAS Properties')

  return (
    <PageShell navLinks={SITE_NAV} hero={<NotFoundHero />} belowFold={<FooterOnly />} contactTo={ROUTES.contact} />
  )
}
