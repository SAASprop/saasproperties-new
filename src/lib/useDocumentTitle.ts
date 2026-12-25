import { useEffect } from 'react'
import { trackPageView } from './analytics'
import { uncover } from './page-transition'
import { currentPath } from './router'
import { stripMarkers } from './stega'

/**
 * Set the browser tab's title for the page on screen, and count the view.
 *
 * index.html carries one <title> for every route, so without this each page —
 * the home page included — was titled "Reem Eleven — SAAS Properties": wrong in
 * the tab, in the history list and in a bookmark. (The build writes each
 * route's own title into its HTML too; this keeps it right as the visitor moves
 * between pages without a reload.)
 *
 * Every page calls this once its title is known, which makes it the place to
 * report a page view: after the page's chunk has loaded, with its own title.
 */
export function useDocumentTitle(rawTitle: string) {
  // Visual editing's markers (lib/stega) belong in the page, where they link
  // text to the Studio, not in the browser tab.
  const title = stripMarkers(rawTitle)
  useEffect(() => {
    document.title = title
    trackPageView(currentPath())
    // Two addresses served by one page (the Media tabs) change title, not
    // component: lift the fade here as well as on mount (PageShell).
    uncover()
  }, [title])
}
