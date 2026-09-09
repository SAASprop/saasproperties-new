import { useLayoutEffect, type RefObject } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useMotionDisabled } from './motion'

gsap.registerPlugin(ScrollTrigger)

/**
 * The page's scroll-reveal pattern, as a hook.
 *
 * Every animated section here follows the same four steps, and until now each
 * one wrote them out again: bail on reduced motion, scope the work to a
 * `gsap.context` so cleanup is total, wait for fonts and two frames before
 * measuring, then refresh. The waiting is the part that matters — these triggers
 * are `once: true`, and one built before the webfont swaps measures against the
 * wrong layout and fires immediately, which no later refresh can undo.
 *
 * `build` receives the section element and may return a cleanup function for
 * anything the context does not own, such as a `gsap.matchMedia()`.
 *
 * New sections should use this. The older ones still carry their own copy of the
 * pattern; they are working and identical in behaviour, so they are left alone
 * rather than churned.
 */
export function useSectionReveal(
  root: RefObject<HTMLElement | null>,
  build: (section: HTMLElement) => void | (() => void),
) {
  const reducedMotion = useMotionDisabled()

  useLayoutEffect(() => {
    if (reducedMotion) return

    const ctx = gsap.context(() => {}, root)
    let cancelled = false
    let teardown: void | (() => void)

    const layoutSettled = Promise.all([
      document.fonts.ready,
      new Promise<void>((resolve) =>
        requestAnimationFrame(() => requestAnimationFrame(() => resolve())),
      ),
    ])

    void layoutSettled.then(() => {
      if (cancelled) return
      const section = root.current
      if (!section) return

      ctx.add(() => {
        teardown = build(section)
        ScrollTrigger.refresh()
      })
    })

    return () => {
      cancelled = true
      teardown?.()
      ctx.revert()
    }
    // `build` is defined inline at every call site, so a new identity each
    // render. Depending on it would rebuild every trigger on every render; the
    // section's animation does not vary with props.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reducedMotion])
}
