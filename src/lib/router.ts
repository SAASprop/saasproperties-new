import { useEffect, useState } from 'react'
import { scrollPageTo } from './smooth-scroll'
import { coverThen } from './page-transition'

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
/** Fired on every in-app navigation (popstate covers Back and Forward). */
export const NAVIGATED = 'app:navigated'

/**
 * Go to a path, optionally scrolling to an element once it is there.
 *
 * The hash is applied after the route has rendered rather than through the URL,
 * because the target section may belong to a page that is not mounted yet — and
 * on this site most of it arrives in a lazily-loaded chunk, so the element can
 * be a few frames behind the route change.
 */
export function navigate(
  path: string,
  options: { hash?: string; replace?: boolean; keepScroll?: boolean } = {},
) {
  const changing = currentPath() !== normalise(path.split(/[?#]/)[0])

  const go = () => {
    const url = href(path) + (options.hash ? `#${options.hash}` : '')
    if (options.replace) window.history.replaceState({}, '', url)
    else window.history.pushState({}, '', url)

    window.dispatchEvent(new CustomEvent(NAVIGATED))

    if (options.hash) scrollToId(options.hash)
    // Immediate, and through Lenis when it is running: a native jump would leave
    // Lenis easing back towards the old page's position.
    // keepScroll: a filter that is also an address (the Media tabs) changes the
    // URL without moving the reader.
    else if (changing && !options.keepScroll) scrollPageTo(0, { immediate: true })
  }

  // A move to another page fades through black (lib/page-transition); a hash on
  // this page, or a tab that keeps the reader in place, changes at once.
  if (changing && !options.keepScroll) coverThen(go)
  else go()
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
  /**
   * The visitor takes over the moment they scroll for themselves. Without this
   * the loop kept re-aiming for its whole budget and dragged the page back
   * against their wheel.
   */
  let cancelled = false
  const INPUTS = ['wheel', 'touchstart', 'keydown'] as const
  const cancel = () => {
    cancelled = true
    INPUTS.forEach((type) => window.removeEventListener(type, cancel))
  }
  INPUTS.forEach((type) => window.addEventListener(type, cancel, { passive: true }))

  const settle = () => {
    if (cancelled) return
    const el = document.getElementById(id)
    const inBudget = performance.now() - start < timeoutMs

    if (!el) {
      if (inBudget) requestAnimationFrame(settle)
      else cancel()
      return
    }

    // Measured against the section's scroll-margin, which is where
    // scrollIntoView actually leaves it. Measured against 0, a section with the
    // site's 6rem margin could never count as arrived, so the loop never ended.
    const margin = parseFloat(getComputedStyle(el).scrollMarginTop) || 0
    const top = el.getBoundingClientRect().top - margin
    if (Math.abs(top) <= TOLERANCE) {
      cancel()
      return
    }

    // Re-aimed when the destination has moved — a lazy section mounting above
    // it, an image decoding — or when the page has stopped short of it, which
    // is what happens when the first scroll is swallowed: arriving from
    // another page, it is issued while that page is still mounting under the
    // fade. Re-issuing a scroll that is still travelling would restart its
    // ease mid-flight and make it stutter, so a moving page is left alone.
    const destination = Math.round(el.getBoundingClientRect().top + window.scrollY - margin)
    const moved = Math.abs(window.scrollY - lastY) > 1
    lastY = window.scrollY
    if (aimedAt === null || Math.abs(destination - aimedAt) > TOLERANCE || !moved) {
      aimedAt = destination
      // Through the shared helper, so with Lenis running the scripted scroll
      // and the visitor's wheel share one easing instead of fighting. Given as
      // a number, already net of the margin: handed the element, Lenis applies
      // the scroll-margin itself, and with an offset on top the section landed
      // a whole margin too low.
      scrollPageTo(destination)
    }

    if (inBudget) window.setTimeout(settle, 350)
    else cancel()
  }
  /** Where the last scroll was sent, in page coordinates. */
  let aimedAt: number | null = null
  /** The page's position at the previous pass, to tell travelling from stalled. */
  let lastY = -1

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
