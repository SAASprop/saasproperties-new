/**
 * The fade between pages.
 *
 * One dark sheet, #curtain in index.html, over everything. It starts down, so
 * the first load fades in from the page's own black rather than popping in.
 * Following a link raises it (a short fade to black), changes page behind it,
 * and lowers it once the new page has mounted. Behind the sheet is where the
 * unsightly parts happen: the next page's code downloading, the scroll jumping
 * back to the top, the old page giving way to the new.
 *
 * It lives outside React (outside #root, styled inline in index.html) so it is
 * on screen before any script runs, and no re-render can ever remove it.
 *
 * Motion switched off on the site: no fade, the page simply changes.
 * Reduced motion at the system level: the fade stays (it is a change of light,
 * not movement) but is quicker; see index.html.
 */

/** How long the fade to black takes before the page changes. Keep in step with index.html. */
const COVER_MS = 280
const COVER_REDUCED_MS = 120

/**
 * The longest the sheet stays down after a page change. A page lowers it as it
 * mounts; this is for a page that takes unusually long to arrive, so the
 * visitor is never left looking at black.
 */
const SAFETY_MS = 2500

let changeTimer = 0
let safetyTimer = 0
/** Between raising the sheet and changing the page: a lift now would expose the old page mid-exit. */
let leaving = false

const curtain = () => document.getElementById('curtain')
// MOTION_ATTR in lib/motion, written out so the router pulls in nothing else.
const motionOff = () => document.documentElement.getAttribute('data-motion') === 'off'
const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

/** Fade to black, then run `change` (the page change itself). */
export function coverThen(change: () => void) {
  const el = curtain()
  window.clearTimeout(changeTimer)

  // Still down (the first load, or a change already under way): no need to wait.
  if (!el || el.dataset.state !== 'open' || motionOff()) {
    change()
    if (el && el.dataset.state !== 'open') armSafety()
    return
  }

  el.dataset.state = 'cover'
  leaving = true
  changeTimer = window.setTimeout(
    () => {
      leaving = false
      change()
      armSafety()
    },
    reduced() ? COVER_REDUCED_MS : COVER_MS,
  )
}

function armSafety() {
  window.clearTimeout(safetyTimer)
  safetyTimer = window.setTimeout(uncover, SAFETY_MS)
}

/**
 * Lift the sheet: the page underneath is ready. Called by every page as it
 * mounts (PageShell) and as its title is set (useDocumentTitle), which also
 * covers two addresses served by one component, such as the Media tabs.
 *
 * Two frames late, so the new page has painted once before it is revealed.
 */
export function uncover() {
  const el = curtain()
  if (!el || el.dataset.state === 'open') return
  window.clearTimeout(safetyTimer)
  requestAnimationFrame(() =>
    requestAnimationFrame(() => {
      // Another page change may have begun in those two frames.
      if (leaving) return
      el.dataset.state = 'open'
    }),
  )
}
