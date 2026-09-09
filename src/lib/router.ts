import { useEffect, useState } from 'react'

/**
 * A router for two pages.
 *
 * Deliberately not a library. The site has two routes and no nested or dynamic
 * matching, and the alternative — react-router — is around 25 kB gzipped on the
 * critical path, which is most of a second on a throttled phone. What follows is
 * the part of it this site actually uses: read the path, change the path, and
 * intercept clicks so a navigation does not reload the document.
 *
 * Base-aware throughout. The deployment can sit at `/` or under a subdirectory
 * (a GitHub Pages project site), so every path is stored without the prefix and
 * `href()` adds it on the way out while `currentPath()` strips it on the way in.
 */

/** The deployment prefix, always with a trailing slash. */
const BASE = import.meta.env.BASE_URL.endsWith('/')
  ? import.meta.env.BASE_URL
  : `${import.meta.env.BASE_URL}/`

/** A site path turned into a URL the browser can use. */
export function href(path: string): string {
  return `${BASE}${path.replace(/^\//, '')}`
}

/**
 * The current site path, normalised: base removed, always leading and trailing
 * slashes. Both are enforced so `/properties/x` and `/properties/x/` are the
 * same route and comparisons need no special cases.
 */
export function currentPath(): string {
  let path = window.location.pathname
  if (path.startsWith(BASE)) path = path.slice(BASE.length - 1)
  if (!path.startsWith('/')) path = `/${path}`
  if (!path.endsWith('/')) path = `${path}/`
  return path
}

/** Fired after a `navigate()`, since pushState raises no event of its own. */
const NAVIGATED = 'app:navigated'

/**
 * Go to a path, optionally scrolling to an element once it is there.
 *
 * The hash is applied after the route has rendered rather than through the URL,
 * because the target section may belong to a page that is not mounted yet — and
 * on this site most of it arrives in a lazily-loaded chunk, so the element can
 * be a few frames behind the route change.
 */
export function navigate(path: string, options: { hash?: string; replace?: boolean } = {}) {
  const url = href(path) + (options.hash ? `#${options.hash}` : '')
  const changing = currentPath() !== normalise(path)

  if (options.replace) window.history.replaceState({}, '', url)
  else window.history.pushState({}, '', url)

  window.dispatchEvent(new CustomEvent(NAVIGATED))

  if (options.hash) scrollToId(options.hash)
  else if (changing) window.scrollTo({ top: 0, behavior: 'auto' })
}

function normalise(path: string): string {
  let p = path.startsWith('/') ? path : `/${path}`
  if (!p.endsWith('/')) p = `${p}/`
  return p
}

/**
 * Scroll to a section, waiting for it to exist.
 *
 * Sections below the hero are code-split and mounted on idle, so a link pressed
 * from another page can land before its target is on the page. This watches for
 * it briefly rather than failing silently, and gives up after a moment so a bad
 * id cannot leave an observer running.
 */
export function scrollToId(id: string, timeoutMs = 4000) {
  const start = performance.now()
  /** How close to the top counts as arrived. */
  const TOLERANCE = 8

  /**
   * Keep correcting until it sticks.
   *
   * One scroll is not enough on this site. The section may not exist yet, and
   * even once it does the page is still growing underneath it: the rest of the
   * chunk mounts, images decode into their reserved boxes, webfonts swap. A
   * smooth scroll begun against a short document aims at a position that is no
   * longer the section's by the time it lands — which is exactly what happened
   * to an old `/#gallery` link, arriving ~2900px short.
   *
   * So this re-checks and re-aims until the target is where it should be, or
   * until the budget runs out.
   */
  const settle = () => {
    const el = document.getElementById(id)

    if (!el) {
      if (performance.now() - start < timeoutMs) requestAnimationFrame(settle)
      return
    }

    const top = el.getBoundingClientRect().top
    if (Math.abs(top) <= TOLERANCE) return

    el.scrollIntoView({ behavior: 'smooth', block: 'start' })

    // Long enough for a smooth scroll to finish before the next look, so this
    // measures the result rather than fighting the animation.
    if (performance.now() - start < timeoutMs) window.setTimeout(settle, 350)
  }

  requestAnimationFrame(settle)
}

/** The current route, re-read on back, forward and `navigate()`. */
export function useRoute(): string {
  const [path, setPath] = useState(currentPath)

  useEffect(() => {
    const sync = () => setPath(currentPath())
    window.addEventListener('popstate', sync)
    window.addEventListener(NAVIGATED, sync)
    return () => {
      window.removeEventListener('popstate', sync)
      window.removeEventListener(NAVIGATED, sync)
    }
  }, [])

  return path
}
