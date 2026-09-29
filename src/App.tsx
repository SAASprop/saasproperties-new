import { lazy, Suspense, useEffect } from 'react'
import { ROUTES } from './lib/routes'
import { navigate, useRoute } from './lib/router'
import { PROPERTY_NAV } from './lib/content'

/**
 * The section ids that belong to the property page, for recognising an old
 * anchored link. Derived from the nav rather than restated, plus contact, which
 * is on both pages and so is deliberately not forwarded.
 */
const PROPERTY_SECTION_IDS = new Set<string>(PROPERTY_NAV.map(({ id }) => id))

/**
 * Two pages, one switch.
 *
 * Each page is its own chunk: a visitor who lands on the home page should not
 * download the property page's sections, and the reverse. The shell, the bar and
 * the design system are shared, so the second page is a small chunk on top of
 * what is already cached.
 */
const Home = lazy(() => import('./pages/Home'))
const ReemEleven = lazy(() => import('./pages/ReemEleven'))
const Projects = lazy(() => import('./pages/Projects'))
const Contact = lazy(() => import('./pages/Contact'))

export default function App() {
  const path = useRoute()

  /**
   * Old anchored links into the page that used to live at `/`.
   *
   * A hash never reaches the server, so no redirect rule can catch these — the
   * host sees a request for `/` and serves the home page, and only the client
   * knows the visitor asked for `#gallery`. Anything matching a section that
   * now lives on the property page is forwarded there, once, on first load.
   *
   * `replace` so the old URL does not sit in the history behind them: pressing
   * back should leave the site, not bounce through the redirect again.
   */
  useEffect(() => {
    if (path !== ROUTES.home) return
    const hash = window.location.hash.replace(/^#/, '')
    if (!hash || !PROPERTY_SECTION_IDS.has(hash)) return
    navigate(ROUTES.reemEleven, { hash, replace: true })
  }, [path])

  /**
   * Anything that is not a known route falls through to the home page.
   *
   * That is also what serves the old URLs. This page used to be the property
   * page at `/`, so an indexed link or a bookmark to `/#gallery` still arrives
   * here — see the redirect note in public/_redirects for how the host is told
   * to send `/` traffic on, and lib/router for the hash handling.
   */
  const page =
    path === ROUTES.reemEleven ? (
      <ReemEleven />
    ) : path === ROUTES.projects ? (
      <Projects />
    ) : path === ROUTES.contact ? (
      <Contact />
    ) : (
      <Home />
    )

  // No fallback: index.html paints a first frame of its own, and each page opens
  // with its loader, so a spinner here would be a third loading state.
  return <Suspense fallback={null}>{page}</Suspense>
}
