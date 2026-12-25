/**
 * Media: the blog and the press coverage, from the live site's Sanity
 * (src/content/site/media.json, written by scripts/sanity-site.mjs).
 *
 * The listing carries every post's card; a post's body is its own JSON file,
 * fetched only when that post is opened. In the Studio's Pages tab all of it,
 * bodies included, comes live from lib/site-data instead.
 */
import { useEffect, useState } from 'react'
import { imageUrl } from './cms/sanity'
import { pageHero } from './site-content'
import { ROUTES } from './routes'
import { perSite, useSiteData, type BlogCard, type BlogPost } from './site-data'

export type { BlogCard, BlogPost }

type Image = { ref: string; alt: string | null } | null

export type MediaItem = {
  kind: 'blog' | 'news'
  key: string
  title: string
  date: string
  description: string
  image: Image
  /** A page here, or the publication's own article. */
  to: string
  source?: string
}

export const blogPath = (slug: string) => `${ROUTES.blogs}${slug}/`

const newestFirst = (a: { date: string }, b: { date: string }) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0)

const TITLES: Record<MediaView, string> = {
  all: 'Media — SAAS Properties',
  blogs: 'Blogs — SAAS Properties',
  news: 'News — SAAS Properties',
}

export type MediaView = 'all' | 'blogs' | 'news'

/** Every post's card, newest first. */
const blogsOf = perSite(({ media }): BlogCard[] => [...media.blogs].sort(newestFirst))

const viewsOf = perSite((site) => {
  const blogItems: MediaItem[] = blogsOf(site).map((blog) => ({
    kind: 'blog',
    key: `blog:${blog.slug}`,
    title: blog.title,
    date: blog.date,
    description: blog.description ?? '',
    image: blog.image,
    to: blogPath(blog.slug),
  }))

  const newsItems: MediaItem[] = [...site.media.news].sort(newestFirst).map((news) => ({
    kind: 'news',
    key: `news:${news.url}`,
    title: news.title,
    date: news.date,
    description: news.description ?? '',
    image: news.image,
    to: news.url,
    source: news.source ?? undefined,
  }))

  return {
    all: { label: 'All', path: ROUTES.media, items: [...blogItems, ...newsItems].sort(newestFirst) },
    blogs: { label: 'Blogs', path: ROUTES.blogs, items: blogItems },
    news: { label: 'News', path: ROUTES.news, items: newsItems },
  } satisfies Record<MediaView, { label: string; path: string; items: MediaItem[] }>
})

/** The three tabs of the Media page and what each lists. */
export const useMediaViews = () => viewsOf(useSiteData())

/**
 * One hero for all three views, made once per version of the content: the tabs
 * change the list beneath it, and a new hero object would have the hero rebuild
 * its scroll effects (and move the reader) on every tab.
 */
const mediaHeroOf = perSite(({ pages }) => {
  const seo = pages.seo as Record<string, { seo?: { description?: string | null } | null }>
  return pageHero(pages, {
    path: '/media',
    label: 'Media',
    displayLines: ['News &', 'Insights'],
    summary:
      seo['/media']?.seo?.description ??
      'Guides to buying in the UAE, news from our projects, and what the press has written about SAAS Properties.',
    alt: 'A SAAS Properties residence.',
  })
})

export const useMediaPage = (view: MediaView) => ({ title: TITLES[view], hero: mediaHeroOf(useSiteData()) })

/** "2 January 2026". UTC, so a date never slips a day with the reader's time zone. */
export const formatDate = (iso: string) =>
  new Date(`${iso}T00:00:00Z`).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  })

export const cardImage = (image: Image, width = 900) => (image ? imageUrl(image.ref, { width }) : null)

/** Each post's body, one chunk apiece. */
const POSTS = import.meta.glob<{ default: BlogPost }>('../content/site/blogs/*.json')

function loadPost(slug: string): Promise<BlogPost | null> {
  const load = POSTS[`../content/site/blogs/${slug}.json`]
  return load ? load().then((module) => module.default) : Promise.resolve(null)
}

/**
 * A post with its body: live in the Pages tab, otherwise its saved file,
 * loaded on demand. `undefined` while loading, `null` if there is no such post.
 */
export function usePost(slug: string): BlogPost | null | undefined {
  const { posts } = useSiteData()
  const [saved, setSaved] = useState<{ slug: string; post: BlogPost | null } | null>(null)

  useEffect(() => {
    if (posts) return
    let current = true
    loadPost(slug).then((post) => current && setSaved({ slug, post }))
    return () => {
      current = false
    }
  }, [slug, posts])

  if (posts) return posts[slug] ?? null
  return saved?.slug === slug ? saved.post : undefined
}

/** A post's card, by its slug. */
export const useBlogCard = (slug: string) => blogsOf(useSiteData()).find((blog) => blog.slug === slug) ?? null

/** Three other posts to read next: the newest, leaving out this one. */
export const useRelated = (slug: string) => blogsOf(useSiteData()).filter((blog) => blog.slug !== slug).slice(0, 3)
