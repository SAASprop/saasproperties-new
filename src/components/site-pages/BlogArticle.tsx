import { useEffect, useRef } from 'react'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { PortableText } from '../rich-text/PortableText'
import { cardImage, formatDate, useBlogCard, usePost } from '../../lib/media'
import { ROUTES } from '../../lib/routes'
import { Link } from '../Link'
import './site-pages.css'

/**
 * A blog post: the heading from the listing's card, which is already on the
 * page, and the body from its own file, which follows a moment later.
 */
export function BlogArticle({ slug }: { slug: string }) {
  const card = useBlogCard(slug)
  const post = usePost(slug)
  const root = useRef<HTMLElement>(null)

  // The body changes the page's height under the footer's triggers.
  useEffect(() => {
    if (post === undefined) return
    const frame = requestAnimationFrame(() => ScrollTrigger.refresh())
    return () => cancelAnimationFrame(frame)
  }, [post])

  if (!card) return null
  const cover = cardImage(card.image, 2400)

  return (
    <article ref={root} aria-labelledby="sp-article-title">
      <header className="sp-article-head mx-auto max-w-[1600px] px-5 md:px-[3.75rem]">
        <nav aria-label="Breadcrumb">
          <ol className="sp-crumbs">
            <li>
              <Link to={ROUTES.home}>Home</Link>
            </li>
            <li>
              <Link to={ROUTES.media}>Media</Link>
            </li>
            <li>
              <Link to={ROUTES.blogs}>Blogs</Link>
            </li>
          </ol>
        </nav>
        <h1 id="sp-article-title" className="sp-article-title font-display">
          {card.title}
        </h1>
        {card.description && <p className="sp-article-standfirst">{card.description}</p>}
        <p className="sp-card-meta">
          <span className="sp-card-kind">Blog</span>
          <time dateTime={card.date}>{formatDate(card.date)}</time>
        </p>
      </header>

      {cover && (
        <div className="mx-auto max-w-[1600px] px-5 md:px-[3.75rem]">
          <div className="sp-plate sp-article-cover">
            <img src={cover} alt={card.image?.alt ?? ''} fetchPriority="high" decoding="async" />
          </div>
        </div>
      )}

      <div className="sp-section">
        <div className="sp-article-body px-5 md:px-0">
          {post ? <PortableText blocks={post.body} imageWidth={1600} /> : <div className="sp-article-loading" aria-busy="true" />}
        </div>
      </div>
    </article>
  )
}
