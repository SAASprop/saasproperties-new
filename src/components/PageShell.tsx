import { Suspense, useEffect, useState, type ReactNode } from 'react'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { LoadingScreen } from './LoadingScreen'
import { Navbar, type NavItem } from './Navbar'
import { RevealProvider } from './RevealProvider'
import { MotionProvider } from './MotionProvider'

/**
 * The frame both pages sit in.
 *
 * Everything here was written for the property page and is entirely
 * project-agnostic: the loader, the bar, the reveal gate, the idle mount of the
 * below-fold chunk, and the trigger refresh once the curtain lifts. It was
 * lifted out rather than copied so the home page cannot drift from it — and so
 * a third page is a hero, a body and a nav list.
 *
 * Callers pass `belowFold` already wrapped in `lazy()`. The split has to happen
 * at the page, because each page has a different chunk to fetch.
 */
export function PageShell({
  navLinks,
  projectMark,
  hero,
  belowFold,
}: {
  navLinks: readonly NavItem[]
  /** The wordmark on the right of the bar. Omitted on the company home page. */
  projectMark?: { src: string; alt: string }
  hero: ReactNode
  belowFold: ReactNode
}) {
  const [revealed, setRevealed] = useState(false)
  /** Whether the sections below the hero have been put on the page yet. */
  const [belowFoldMounted, setBelowFoldMounted] = useState(false)

  /**
   * Mount everything under the hero once the main thread is free, or the moment
   * the visitor moves towards it — whichever comes first.
   *
   * Those sections each build a GSAP context, split text and register
   * ScrollTriggers on mount, and doing all of it in the same tick as the loader
   * lifting produced a single three-second task: the hero could not paint, and
   * nothing on the page could respond, until it finished. Waiting for idle
   * breaks that into work the browser schedules around the first paint instead.
   *
   * The scroll and pointer listeners are the safety net. Idle may never come on
   * a busy device, and a visitor who starts scrolling immediately must not find
   * an empty page under the hero.
   */
  useEffect(() => {
    if (belowFoldMounted) return

    const mount = () => setBelowFoldMounted(true)

    // requestIdleCallback is missing on Safari before 17, so it is read off the
    // window rather than called directly, and a timer stands in where it is not
    // there. Captured before the branch so the cleanup cancels the right one.
    const hasIdle = typeof window.requestIdleCallback === 'function'
    const idleId = hasIdle ? window.requestIdleCallback(mount, { timeout: 1500 }) : 0
    const timerId = hasIdle ? 0 : window.setTimeout(mount, 400)

    window.addEventListener('scroll', mount, { once: true, passive: true })
    window.addEventListener('pointerdown', mount, { once: true, passive: true })

    return () => {
      if (hasIdle) window.cancelIdleCallback(idleId)
      else window.clearTimeout(timerId)
      window.removeEventListener('scroll', mount)
      window.removeEventListener('pointerdown', mount)
    }
  }, [belowFoldMounted])

  // Every ScrollTrigger position is a measurement, and they were all taken while
  // the loader was up with the body's scroll locked. Dismissing it returns the
  // scrollbar and changes the width everything was measured against, so they are
  // all stale by a few pixels until this runs. Deferred a frame so it measures
  // after the dismissal lands.
  useEffect(() => {
    if (!revealed) return
    const frame = requestAnimationFrame(() => ScrollTrigger.refresh())
    return () => cancelAnimationFrame(frame)
  }, [revealed])

  return (
    <MotionProvider>
      <LoadingScreen onComplete={() => setRevealed(true)} />

      {/* The bar sits outside the reveal gate so it is in place the moment the
          loader clears. */}
      <Navbar links={navLinks} projectMark={projectMark} />

      {/*
        Not opacity-gated on the loader.

        The loader is a fixed, fully opaque overlay at z-9999 — it already hides
        everything behind it — so holding the page at opacity 0 underneath it
        changed nothing visually and cost twice over: the browser could not
        report any content as painted until the fade finished, which is what put
        Largest Contentful Paint near four seconds, and animating opacity across
        a subtree this large promotes and repaints the entire page at the moment
        the loader leaves. The curtain lifting is the whole transition.
      */}
      <main className="mx-auto max-w-[1600px]">
        {/* Entrance animations need to know when the loader has actually
            cleared, or they play out behind it. */}
        <RevealProvider revealed={revealed}>{hero}</RevealProvider>

        {/* No fallback: the alternative to an empty space below the hero is a
            placeholder of the wrong height, which would shift the page when the
            real thing replaced it. Nothing here is above the fold. */}
        {belowFoldMounted && <Suspense fallback={null}>{belowFold}</Suspense>}
      </main>
    </MotionProvider>
  )
}
