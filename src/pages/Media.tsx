import { lazy } from 'react'
import { PageShell } from '../components/PageShell'
import { ScrollStory } from '../components/scroll-story'
import { MediaIndex } from '../components/site-pages/MediaIndex'
import { SITE_NAV } from '../lib/content'
import { useMediaPage, type MediaView } from '../lib/media'
import { ROUTES } from '../lib/routes'
import { useDocumentTitle } from '../lib/useDocumentTitle'

const FooterOnly = lazy(() => import('../components/FooterOnly'))

/** Media — the blog and the press, at /media/, /media/blogs/ and /media/news/. */
export default function Media({ view }: { view: MediaView }) {
  const page = useMediaPage(view)
  useDocumentTitle(page.title)

  return (
    <PageShell
      navLinks={SITE_NAV}
      hero={
        <>
          <ScrollStory content={page.hero} />
          <MediaIndex view={view} />
        </>
      }
      belowFold={<FooterOnly />}
      contactTo={ROUTES.contact}
    />
  )
}
