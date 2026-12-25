/**
 * Visual editing in the Studio's Pages tab. Loaded only when the site is in
 * that frame (see lib/live and main.tsx), so none of it reaches visitors.
 *
 * - Live content. Inside the Pages tab the Studio runs each query with the
 *   editor's own login and draft perspective, and sends the result here
 *   (Sanity's "live mode"), so the frame shows unpublished edits as they are
 *   typed and no read token is ever put in the browser. The queries are the
 *   build's own (lib/cms/property-query.mjs, lib/cms/site-query.mjs) and the
 *   results go through the same code as the saved snapshots: property pages
 *   through LiveProperty; Home, Our Projects, About, the legal pages, the FAQ,
 *   Media, the blog and the footer through LiveSite.
 * - Click to edit. Live text carries invisible markers ("stega") naming the
 *   document and field it came from; the overlays read them, outline the text
 *   and open that field in the Studio when it is clicked.
 * - Navigation. Moving between pages in the frame updates the Pages tab's
 *   address and document, and picking a page in the tab's navigator moves the
 *   frame.
 */
import { useEffect, useMemo, type ReactNode } from 'react'
import { createClient } from '@sanity/client'
import { createQueryStore } from '@sanity/react-loader'
import { VisualEditing } from '@sanity/visual-editing/react'
import type { HistoryAdapter } from '@sanity/visual-editing'
import { PROPERTY_BY_ID_QUERY, normalizeProperty } from '../lib/cms/property-query.mjs'
import { SITE_QUERY, shapeSite } from '../lib/cms/site-query.mjs'
import { SAVED_SITE, SiteDataContext, type SiteData } from '../lib/site-data'
import { LiveContext, type LiveApi } from '../lib/live'
import { propertyFromSnapshot } from '../lib/properties'
import type { Property } from '../lib/property'
import { NAVIGATED, navigate } from '../lib/router'

const BASE = import.meta.env.BASE_URL.endsWith('/') ? import.meta.env.BASE_URL : `${import.meta.env.BASE_URL}/`

const client = createClient({
  projectId: 'w2rp7oel',
  dataset: 'production',
  apiVersion: '2024-01-01',
  useCdn: true,
  perspective: 'published',
  // The markers' links point at this site's own Studio.
  stega: { enabled: true, studioUrl: `${BASE}studio` },
})

const { useQuery, useLiveMode } = createQueryStore({ client, ssr: false })

function LiveProperty({ property, children }: { property: Property; children: (property: Property) => ReactNode }) {
  const { data } = useQuery<unknown>(PROPERTY_BY_ID_QUERY, { id: property.sanityId })
  const live = useMemo(() => {
    if (!data) return null
    try {
      return propertyFromSnapshot(normalizeProperty(data, { keepStega: true }))
    } catch (error) {
      // A half-written draft the page can't lay out yet: keep showing the
      // last good version rather than a blank frame.
      console.warn('[preview] could not lay out the draft; showing the saved version', error)
      return null
    }
  }, [data])
  return <>{children(live ?? property)}</>
}

const API: LiveApi = { Property: LiveProperty }

/**
 * Site settings, the company pages and the blog, live: one query, as the build
 * runs it, shaped by the same code, so every page reading lib/site-data shows
 * the drafts.
 */
function LiveSite({ children }: { children: ReactNode }) {
  const { data } = useQuery<unknown>(SITE_QUERY)
  const site = useMemo((): SiteData => {
    if (!data) return SAVED_SITE
    try {
      const { settings, pages, blogs, media } = shapeSite(data, { keepStega: true })
      return { settings, pages, media, posts: Object.fromEntries(blogs.map((post) => [post.slug, post])) }
    } catch (error) {
      console.warn('[preview] could not lay out the drafts; showing the saved site', error)
      return SAVED_SITE
    }
  }, [data])
  return <SiteDataContext value={site}>{children}</SiteDataContext>
}

/** The app's path for a URL the Studio sends, without the site's base. */
function appPath(url: string): { path: string; hash?: string } {
  const target = new URL(url, window.location.href)
  let path = target.pathname
  if (BASE !== '/' && path.startsWith(BASE)) path = path.slice(BASE.length - 1)
  return { path: `${path}${target.search}`, hash: target.hash.slice(1) || undefined }
}

/** Keeps the Pages tab's address and the frame's in step, both ways. */
const history: HistoryAdapter = {
  subscribe(report) {
    const send = () =>
      report({
        type: 'push',
        url: `${window.location.pathname}${window.location.search}${window.location.hash}`,
      })
    send()
    window.addEventListener(NAVIGATED, send)
    window.addEventListener('popstate', send)
    return () => {
      window.removeEventListener(NAVIGATED, send)
      window.removeEventListener('popstate', send)
    }
  },
  update(update) {
    if (update.type === 'pop') return window.history.back()
    const { path, hash } = appPath(update.url)
    navigate(path, { hash, replace: update.type === 'replace' })
  },
}

export function PreviewRoot({ children }: { children: ReactNode }) {
  useLiveMode({ client })

  // Marks the page, so styles or scripts can tell when they are in the editor.
  useEffect(() => {
    document.documentElement.dataset.preview = 'true'
  }, [])

  return (
    <LiveContext value={API}>
      <LiveSite>{children}</LiveSite>
      <VisualEditing
        portal
        history={history}
        // Edits arrive live, so only the Pages tab's own Refresh button
        // reloads the frame.
        refresh={(payload) => (payload.source === 'manual' ? (window.location.reload(), Promise.resolve()) : false)}
      />
    </LiveContext>
  )
}
