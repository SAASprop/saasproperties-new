import { useRef } from 'react'
import { useRelated, blogPath } from '../lib/media'
import { ROUTES } from '../lib/routes'
import { MediaCard } from './site-pages/MediaCard'
import { useRise } from './site-pages/useRise'
import { Link } from './Link'
import { ContactFooter } from './ContactFooter'

/** Beneath a post: three more to read, then the footer. */
export default function BlogBelowFold({ slug }: { slug: string }) {
  const root = useRef<HTMLElement>(null)
  useRise(root)
  const related = useRelated(slug)

  return (
    <>
      <section ref={root} className="sp-section sp-section--lifted" aria-labelledby="sp-related-heading">
        <div className="mx-auto max-w-[1600px] px-5 md:px-[3.75rem]">
          <p data-sp="rise" className="sp-hide eyebrow">
            Keep reading
          </p>
          <h2 id="sp-related-heading" data-sp="rise" className="sp-hide sp-heading font-display">
            More from the blog
          </h2>
          <div className="sp-cards">
            {related.map((blog) => (
              <MediaCard
                key={blog.slug}
                item={{
                  kind: 'blog',
                  key: blog.slug,
                  title: blog.title,
                  date: blog.date,
                  description: blog.description ?? '',
                  image: blog.image,
                  to: blogPath(blog.slug),
                }}
              />
            ))}
          </div>
          <div className="sp-more-row">
            <Link to={ROUTES.blogs} className="sp-btn">
              All posts
            </Link>
          </div>
        </div>
      </section>
      <ContactFooter />
    </>
  )
}
