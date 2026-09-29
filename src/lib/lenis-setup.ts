import Lenis from 'lenis'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { getLenis, setLenis } from './smooth-scroll'
import 'lenis/dist/lenis.css'

gsap.registerPlugin(ScrollTrigger)

/**
 * Smooth scrolling, site-wide.
 *
 * Lenis eases the wheel so a notch glides rather than jumps. It leaves touch
 * alone: a phone already scrolls with momentum, and a scripted imitation of
 * that under a thumb only ever feels worse.
 *
 * It runs on GSAP's ticker rather than its own requestAnimationFrame, so Lenis
 * and every ScrollTrigger read the same scroll position on the same frame. Two
 * clocks is how a pinned section ends up a frame out of step with the page and
 * visibly shivers.
 *
 * Nobody who has asked for reduced motion gets it — smoothing is motion.
 *
 * Returns the teardown. Started by PageShell; a second call while one is
 * running is a no-op, so StrictMode's double effect cannot make two.
 */
export function startSmoothScroll(): () => void {
  if (getLenis()) return () => {}
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return () => {}

  const instance = new Lenis({
    // The easing weight per frame. Lower is floatier; this is a touch under
    // Lenis's default of 0.1, which reads as unhurried without lagging the hand.
    lerp: 0.09,
    smoothWheel: true,
    // Horizontal gestures pass straight through, so the portfolio rail and the
    // timeline strip still scroll sideways under a trackpad.
    gestureOrientation: 'vertical',
  })
  setLenis(instance)

  instance.on('scroll', ScrollTrigger.update)
  const tick = (time: number) => instance.raf(time * 1000)
  gsap.ticker.add(tick)
  // Lenis owns the easing now. GSAP's lag smoothing would otherwise stretch a
  // dropped frame into a stall and the two would drift apart.
  gsap.ticker.lagSmoothing(0)

  // The overlays — mobile menu, lightbox, document gate — lock the page by
  // setting body overflow. Lenis drives the scroll itself and does not see
  // that, so it would carry on scrolling the page under an open menu. Watching
  // the one property they all set covers every lock, present and future,
  // without any of them having to know Lenis exists.
  const syncLock = () => {
    if (document.body.style.overflow === 'hidden') instance.stop()
    else instance.start()
  }
  const observer = new MutationObserver(syncLock)
  observer.observe(document.body, { attributes: true, attributeFilter: ['style'] })
  syncLock()

  return () => {
    observer.disconnect()
    gsap.ticker.remove(tick)
    instance.destroy()
    setLenis(null)
  }
}
