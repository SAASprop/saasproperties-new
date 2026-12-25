import { lazy } from 'react'
import { PageShell } from '../components/PageShell'
import { BlogArticle } from '../components/site-pages/BlogArticle'
import { SITE_NAV } from '../lib/content'
import { useBlogCard } from '../lib/media'
import { ROUTES } from '../lib/routes'
import { useDocumentTitle } from '../lib/useDocumentTitle'

const BlogBelowFold = lazy(() => import('../components/BlogBelowFold'))

/** One blog post, at /media/blogs/<slug>/. */
export default function BlogPost({ slug }: { slug: string }) {
  const card = useBlogCard(slug)
  useDocumentTitle(card ? `${card.seoTitle || card.title} — SAAS Properties` : 'Media — SAAS Properties')

  return (
    <PageShell
      navLinks={SITE_NAV}
      hero={<BlogArticle slug={slug} />}
      belowFold={<BlogBelowFold slug={slug} />}
      contactTo={ROUTES.contact}
    />
  )
}
