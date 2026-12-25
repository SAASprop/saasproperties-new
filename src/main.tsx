import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'
import { inPresentation } from './lib/live'
import './index.css'

/**
 * Links from when the site lived under /saasproperties-new/.
 *
 * It was a GitHub Pages project site at saasprop.github.io/saasproperties-new/
 * until it moved to the root. Old bookmarks and shared links still carry that
 * prefix; Pages has no file there, so it serves 404.html — which is this app —
 * and this drops the prefix before the router reads the path, so
 * /saasproperties-new/contact-us/ opens Contact Us rather than the home page.
 * Only when the site is served from the root: under the old base the prefix is
 * the real base and must be left alone.
 */
const LEGACY_BASE = '/saasproperties-new'
const { pathname, search, hash } = window.location
if (
  import.meta.env.BASE_URL === '/' &&
  (pathname === LEGACY_BASE || pathname.startsWith(`${LEGACY_BASE}/`))
) {
  window.history.replaceState(null, '', (pathname.slice(LEGACY_BASE.length) || '/') + search + hash)
}

const root = document.getElementById('root')
if (!root) throw new Error('Missing #root element')

// In the Studio's Pages tab the app renders inside the visual-editing layer,
// fetched only then (see lib/live): visitors never download it.
if (inPresentation()) {
  void import('./preview/Preview').then(({ PreviewRoot }) =>
    createRoot(root).render(
      <StrictMode>
        <PreviewRoot>
          <App />
        </PreviewRoot>
      </StrictMode>,
    ),
  )
} else {
  createRoot(root).render(
    <StrictMode>
      <App />
    </StrictMode>,
  )
}
