import { lazy, Suspense, useEffect } from 'react'
import { blogSlugOf, isPropertyPath, legacyPathFor, ROUTES } from './lib/routes'
import { currentPath, navigate, useRoute } from './lib/router'
import { PROPERTY_NAV } from './lib/content'
import { useSiteData } from './lib/site-data'

/**
 * The section ids that belong to the property page, for recognising an old
 * anchored link. Derived from the nav rather than restated, plus contact, which
 * is on both pages and so is deliberately not forwarded.
 */
const PROPERTY_SECTION_IDS = new Set<string>(PROPERTY_NAV.map(({ id }) => id))

/**
 * The pages, one switch. Every property shares one page component; which
 * properties have a page comes from Sanity (see isPropertyPath).
 *
 * Each page is its own chunk: a visitor who lands on the home page should not
 * download the property page's sections, and the reverse. The shell, the bar and
 * the design system are shared, so the second page is a small chunk on top of
 * what is already cached.
 */
const Home = lazy(() => import('./pages/Home'))
const PropertyPage = lazy(() => import('./pages/PropertyPage'))
const Projects = lazy(() => import('./pages/Projects'))
const Contact = lazy(() => import('./pages/Contact'))
const About = lazy(() => import('./pages/About'))
const Legal = lazy(() => import('./pages/Legal'))
const Media = lazy(() => import('./pages/Media'))
const BlogPost = lazy(() => import('./pages/BlogPost'))
const NotFound = lazy(() => import('./pages/NotFound'))

/**
 * The live site's addresses, all under /en, sent to theirs here.
 *
 * The host does this with a 301 (public/_redirects) where it reads that file;
 * this is the same mapping for a host that does not, such as GitHub Pages,
 * which serves 404.html (this app) for an unknown path. Run once, before the
 * first render, so the visitor never sees the home page flash on the way.
 */
const legacy = legacyPathFor(currentPath().replace(/\/$/, '') || '/')
if (legacy) navigate(legacy, { replace: true, hash: window.location.hash.replace(/^#/, '') || undefined })

/**
 * This site's own earlier addresses: `/overview`, `/gallery` and the rest were
 * sections of the Reem Eleven page when it lived at `/`. public/_redirects
 * sends them on with a 301; this does the same where that file is not read.
 */
const OLD_SECTION = /^\/(overview|features|gallery|floor-plan|location)\/$/.exec(currentPath())
if (!legacy && OLD_SECTION) navigate(ROUTES.reemEleven, { replace: true, hash: OLD_SECTION[1] })

export default function App() {
  const path = useRoute()
  // Only set in the Studio's Pages tab, where a post may not be built yet.
  const { posts } = useSiteData()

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
   * Anything that is not a known route is the Page not found page, which the
   * build also writes as 404.html (served with a 404 status, noindexed).
   *
   * Old addresses never get this far: the live site's /en/... URLs and this
   * site's earlier /overview-style links are forwarded before the first render
   * (see `legacy` above), and old /#gallery anchors by the effect above.
   */
  const blogSlug = blogSlugOf(path, posts)
  const page =
    isPropertyPath(path) ? (
      // Keyed on the path so moving between two properties mounts a fresh page,
      // with its own entrance and scroll triggers, rather than swapping the data
      // under one that has already played its entrance.
      <PropertyPage key={path} path={path} />
    ) : path === ROUTES.projects ? (
      <Projects />
    ) : path === ROUTES.contact ? (
      <Contact />
    ) : path === ROUTES.about ? (
      <About />
    ) : path === ROUTES.privacy ? (
      <Legal key="privacy" which="privacy" />
    ) : path === ROUTES.terms ? (
      <Legal key="terms" which="terms" />
    ) : path === ROUTES.media ? (
      <Media view="all" />
    ) : path === ROUTES.blogs ? (
      <Media view="blogs" />
    ) : path === ROUTES.news ? (
      <Media view="news" />
    ) : blogSlug ? (
      <BlogPost key={path} slug={blogSlug} />
    ) : path === ROUTES.home ? (
      <Home />
    ) : (
      // Keyed on the path, so following one dead link to another starts afresh.
      <NotFound key={path} />
    )

  // No fallback: while a page's code loads, the dark sheet from index.html is
  // down over it (lib/page-transition), and shows a small spinner of its own
  // if the wait runs long.
  return <Suspense fallback={null}>{page}</Suspense>
}
