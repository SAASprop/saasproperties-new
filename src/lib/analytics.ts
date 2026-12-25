/**
 * Page views for a single-page app.
 *
 * GTM and the Snap Pixel count the first page when they load (see the
 * analytics plugin in vite.config.ts, production builds only). A move between
 * pages here is a pushState, not a page load, so neither would see it: this
 * reports each one. In GTM, a trigger on the custom event `virtual_page_view`
 * (or a History Change trigger) sends it on to GA4.
 *
 * Does nothing where the tags are not on the page: development, previews.
 */
type Snaptr = (...args: unknown[]) => void

declare global {
  interface Window {
    snaptr?: Snaptr
    dataLayer?: Record<string, unknown>[]
  }
}

let first = true

export function trackPageView(path: string) {
  // The first view is the page load, which the tags already counted.
  if (first) {
    first = false
    return
  }
  if (window.dataLayer) {
    window.dataLayer.push({
      event: 'virtual_page_view',
      page_path: path,
      page_location: window.location.href,
      page_title: document.title,
    })
  }
  window.snaptr?.('track', 'PAGE_VIEW')
}
