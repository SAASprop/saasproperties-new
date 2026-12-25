// The attribute is for vite.config.ts, which imports this file under Node.
import PROPERTY_INDEX from '../content/sanity/index.json' with { type: 'json' }
import BLOG_SLUGS from '../content/site/blog-slugs.json' with { type: 'json' }

/**
 * Every path on the site, in one place.
 *
 * Written without the deployment's base prefix — `href()` in lib/router adds
 * that — so these read as the site's own structure rather than as URLs, and a
 * move between a root domain and a subdirectory needs no edit here.
 */
export const ROUTES = {
  home: '/',
  /**
   * The property this site's old root page was about; old anchored links to
   * `/#gallery` and the like are forwarded here. Every property's own route
   * comes from Sanity — see PROPERTY_PATHS below.
   */
  reemEleven: '/properties/abu-dhabi/reem-eleven/',
  /**
   * Every project in one grid — the "View all projects" destination. It sits at
   * the root of the same /properties/ path the project pages live under, so the
   * address reads as the index it is.
   */
  projects: '/properties/',
  /** Contact Us — the details, the form, both sales galleries, and the FAQ. */
  contact: '/contact-us/',
  /** About Us, from the live site's page in Sanity. */
  about: '/about-us/',
  privacy: '/privacy-policy/',
  terms: '/terms-and-conditions/',
  /** Media: blogs and news together, and each on its own. Posts live under blogs. */
  media: '/media/',
  blogs: '/media/blogs/',
  news: '/media/news/',
} as const

export type RoutePath = (typeof ROUTES)[keyof typeof ROUTES]

/**
 * Every property page's route, from the same addresses the live site uses:
 * `/properties/<emirate>/<project>/`. Read from the small index the Sanity fetch
 * writes, so the router and the portfolio know which pages exist without
 * loading any property's content.
 */
const PROPERTY_PATHS = new Map(
  PROPERTY_INDEX.flatMap(({ title, pathname }) =>
    pathname ? [[title, `${pathname.replace(/\/$/, '')}/`] as const] : [],
  ),
)

/** Properties with a website of their own, which the portfolio links out to. */
const EXTERNAL_SITES = new Map(
  PROPERTY_INDEX.flatMap(({ title, externalUrl }) => (externalUrl ? [[title, externalUrl] as const] : [])),
)

/** Every property page's route. vite.config.ts writes a file for each. */
export const PROPERTY_ROUTES: readonly string[] = [...PROPERTY_PATHS.values()]

/** Whether a site path is a property page. */
export function isPropertyPath(path: string): boolean {
  return PROPERTY_ROUTES.includes(path)
}

/** A property's page, by its name as published, or null if it has none. */
export function propertyPathFor(name: string): string | null {
  return PROPERTY_PATHS.get(name) ?? null
}

/**
 * Where a property's name links: its page here, or its own website for the
 * properties that have one (Link opens those in a new tab). Null if neither.
 */
export function propertyLinkFor(name: string): string | null {
  return PROPERTY_PATHS.get(name) ?? EXTERNAL_SITES.get(name) ?? null
}

/** Every blog post's route: `/media/blogs/<slug>/`, as on the live site less its /en. */
export const BLOG_ROUTES: readonly string[] = BLOG_SLUGS.map((slug) => `${ROUTES.blogs}${slug}/`)

/**
 * The blog a path is, or null. `live` is the Pages tab's posts, which may
 * include one written since the last build (see lib/site-data).
 */
export function blogSlugOf(path: string, live?: Record<string, unknown> | null): string | null {
  if (BLOG_ROUTES.includes(path)) return path.slice(ROUTES.blogs.length).replace(/\/$/, '')
  if (!live || !path.startsWith(ROUTES.blogs)) return null
  const slug = path.slice(ROUTES.blogs.length).replace(/\/$/, '')
  return slug && !slug.includes('/') && slug in live ? slug : null
}

/** The Projects grid, opened on one emirate (the live site's /properties/<emirate> pages). */
export const projectsIn = (emirate: 'abu-dhabi' | 'dubai') => `${ROUTES.projects}?emirate=${emirate}`

/**
 * Where a live-site address goes on this site, or null when it is not one.
 *
 * Every live URL carries an /en prefix; this site has none. The host's redirect
 * rules (public/_redirects) do this with a 301 wherever it runs; this is the
 * same mapping for hosts that ignore that file (GitHub Pages), applied by the
 * app on load. Keep the two in step.
 */
export function legacyPathFor(path: string): string | null {
  if (!/^\/en(\/|$)/.test(path)) return null
  const rest = path.replace(/^\/en/, '') || '/'
  const emirate = /^\/properties\/(abu-dhabi|dubai)\/?$/.exec(rest)
  if (emirate) return projectsIn(emirate[1] as 'abu-dhabi' | 'dubai')
  const old = /^\/properties\/city\/([^/]+)\/property\/([^/]+)\/?$/.exec(rest)
  if (old) return `/properties/${old[1]}/${old[2]}/`
  if (/^\/about\/?$/.test(rest)) return ROUTES.about
  return rest.endsWith('/') ? rest : `${rest}/`
}
