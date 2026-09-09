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
} as const

export type RoutePath = (typeof ROUTES)[keyof typeof ROUTES]
