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
   * The shape is `/properties/<emirate>/<project>/`, so a second development
   * is a new entry here and a new page component. Nothing else needs to know.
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
} as const

export type RoutePath = (typeof ROUTES)[keyof typeof ROUTES]
