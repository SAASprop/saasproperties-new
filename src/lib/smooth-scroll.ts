import type Lenis from 'lenis'

/**
 * The live smooth-scroll instance, and the one way to scroll the page.
 *
 * Deliberately free of runtime imports: the router uses `scrollPageTo`, and the
 * router is in the entry bundle, so anything imported here is on the critical
 * path of the first paint. Lenis and GSAP are wired up in lenis-setup, which
 * loads with the page alongside GSAP itself.
 */
let lenis: Lenis | null = null

export function setLenis(instance: Lenis | null) {
  lenis = instance
}

/** The live instance, when smooth scrolling is on. */
export function getLenis(): Lenis | null {
  return lenis
}

const easeOutExpo = (t: number) => (t === 1 ? 1 : 1 - Math.pow(2, -10 * t))

/**
 * Scroll the page — the one way every scripted scroll on the site goes.
 *
 * Through Lenis when it is running, so a scripted scroll and the visitor's own
 * wheel share one easing and never fight over the position. Natively when it is
 * not: reduced motion, or before the page has started it.
 */
export function scrollPageTo(
  target: number | HTMLElement,
  options: { offset?: number; duration?: number; immediate?: boolean } = {},
) {
  const { offset = 0, duration = 1.2, immediate = false } = options

  if (lenis) {
    lenis.scrollTo(target, { offset, duration, immediate, easing: easeOutExpo, force: true })
    return
  }

  const top =
    typeof target === 'number'
      ? target + offset
      : target.getBoundingClientRect().top + window.scrollY + offset
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  window.scrollTo({ top, behavior: immediate || reduce ? 'auto' : 'smooth' })
}
