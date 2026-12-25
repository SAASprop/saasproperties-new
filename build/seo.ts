/**
 * The search and sharing layer, written into the HTML at build time.
 *
 * This is a client-rendered app, so without this every route would be served
 * with index.html's one <title> and description, and a link shared to WhatsApp
 * or LinkedIn (whose crawlers run no JavaScript) would preview as the same page
 * whatever was shared. vite.config.ts calls headFor() for each route it writes
 * and puts the result in that route's index.html, and writes sitemap.xml and
 * robots.txt from the same list.
 *
 * The copy is the live site's own, from Sanity: each page's SEO title,
 * description and image as its editors set them, each property's seoTitle and
 * seoDescription, each blog post's.
 *
 * One switch: VITE_SITE_URL, the production address (https://saasproperties.com).
 * With it, pages carry canonical URLs and are indexable, and the sitemap is
 * written. Without it (a preview, a GitHub Pages copy) every page says noindex
 * and robots.txt disallows everything, so a staging copy can never compete with
 * the real site in search results.
 */
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import PAGES from '../src/content/site/pages.json' with { type: 'json' }
import MEDIA from '../src/content/site/media.json' with { type: 'json' }
import SETTINGS from '../src/content/site/settings.json' with { type: 'json' }
import PROPERTY_INDEX from '../src/content/sanity/index.json' with { type: 'json' }
import { imageUrl } from '../src/lib/cms/sanity.js'
import { BLOG_ROUTES, PROPERTY_ROUTES, ROUTES } from '../src/lib/routes.js'

type Image = { ref: string; alt?: string | null } | null | undefined

export type Head = {
  path: string
  title: string
  description: string
  image?: { url: string; alt: string }
  type: 'website' | 'article'
  noindex: boolean
  jsonLd: object[]
  /** For the sitemap. */
  lastmod?: string
}

/**
 * The organisation, for the home page's structured data. Keep in step with
 * BRAND in src/lib/content.ts, which the build cannot import (it is written
 * for the bundler, not for Node).
 */
const ORGANISATION = {
  name: 'SAAS Properties',
  email: 'info@saasproperties.com',
  telephone: '+97180027',
  sameAs: [
    'https://www.instagram.com/saasproperties/',
    'https://ae.linkedin.com/company/saas-properties',
    'https://www.facebook.com/p/SAAS-Properties-100086726346973/',
    'https://www.youtube.com/@saasproperties',
    'https://www.tiktok.com/@saasproperties.com',
  ],
}

const SITE_NAME = SETTINGS.siteName || 'SAAS Properties'

/** "About us" → "About us | SAAS Properties"; a title that already names the company is left alone. */
const titled = (title: string) => (/saas/i.test(title) ? title : `${title} | ${SITE_NAME}`)

const ogImage = (image: Image) =>
  image?.ref ? { url: imageUrl(image.ref, { width: 1200, quality: 80 }).replace('fm=webp', 'fm=jpg'), alt: image.alt ?? '' } : undefined

type PageSeo = {
  title?: string | null
  seo?: { title?: string | null; description?: string | null; image?: Image; noIndex?: boolean | null } | null
  hero?: Image
}
const PAGE_SEO = PAGES.seo as Record<string, PageSeo>

/** A page whose SEO is set in Sanity, by its live path (no /en, no trailing slash). */
function fromPage(path: string, livePath: string, fallback: { title: string; description: string }): Head {
  const page = PAGE_SEO[livePath]
  return {
    path,
    title: titled(page?.seo?.title || page?.title || fallback.title),
    description: page?.seo?.description || fallback.description,
    image: ogImage(page?.seo?.image ?? page?.hero),
    type: 'website',
    noindex: Boolean(page?.seo?.noIndex),
    jsonLd: [],
  }
}

function fromProperty(root: string, path: string): Head | null {
  const entry = PROPERTY_INDEX.find((p) => p.pathname && `${p.pathname.replace(/\/$/, '')}/` === path)
  if (!entry) return null
  const data = JSON.parse(readFileSync(join(root, `src/content/sanity/${entry.slug}.json`), 'utf8'))
  return {
    path,
    title: titled(data.seoTitle || data.title),
    description: data.seoDescription || (data.excerpt?.[0] ?? ''),
    image: ogImage(data.hero?.background),
    type: 'website',
    noindex: false,
    jsonLd: [],
    lastmod: data._updatedAt?.slice(0, 10),
  }
}

/**
 * A post's own structured data, if its editor wrote some in Sanity, with any
 * live-site address in it moved to this site's (no /en prefix).
 */
function editorSchema(root: string, slug: string, siteUrl: string | null): object[] {
  try {
    const post = JSON.parse(readFileSync(join(root, `src/content/site/blogs/${slug}.json`), 'utf8'))
    if (!post.schemaMarkup) return []
    const text = post.schemaMarkup
      .replace(/<\/?script[^>]*>/gi, '')
      .replace(/https:\/\/saasproperties\.com\/en(\/|")/g, `${siteUrl ?? 'https://saasproperties.com'}$1`)
    const parsed = JSON.parse(text)
    return Array.isArray(parsed) ? parsed : [parsed]
  } catch {
    // Malformed markup is left out rather than shipped broken.
    return []
  }
}

function fromBlog(root: string, path: string, siteUrl: string | null): Head | null {
  const slug = path.slice(ROUTES.blogs.length).replace(/\/$/, '')
  const blog = MEDIA.blogs.find((b) => b.slug === slug)
  if (!blog) return null
  const image = ogImage(blog.seoImage ?? blog.image)
  const own = editorSchema(root, slug, siteUrl)
  return {
    path,
    title: titled(blog.seoTitle || blog.title),
    description: blog.description ?? '',
    image,
    type: 'article',
    noindex: false,
    lastmod: blog.date,
    jsonLd: own.length
      ? own
      : [
          {
            '@context': 'https://schema.org',
            '@type': 'BlogPosting',
            headline: blog.title,
            description: blog.description ?? undefined,
            datePublished: blog.date,
            image: image?.url,
            author: { '@type': 'Organization', name: SITE_NAME },
            publisher: { '@type': 'Organization', name: SITE_NAME },
            ...(siteUrl ? { mainEntityOfPage: `${siteUrl}${path}` } : {}),
          },
        ],
  }
}

/** The head for one route, or null for a path the site does not have. */
export function headFor(path: string, { root, siteUrl }: { root: string; siteUrl: string | null }): Head | null {
  switch (path) {
    case ROUTES.home: {
      const head = fromPage(path, '/', {
        title: "UAE's Luxury Real Estate Developer",
        description: 'SAAS Properties, a boutique luxury real estate developer in the UAE.',
      })
      head.jsonLd = [
        {
          '@context': 'https://schema.org',
          '@type': 'RealEstateAgent',
          name: ORGANISATION.name,
          email: ORGANISATION.email,
          telephone: ORGANISATION.telephone,
          sameAs: ORGANISATION.sameAs,
          areaServed: ['Abu Dhabi', 'Dubai'],
          ...(siteUrl ? { url: `${siteUrl}/` } : {}),
        },
      ]
      return head
    }
    case ROUTES.projects:
      return fromPage(path, '/properties', { title: 'All Properties', description: '' })
    case ROUTES.contact:
      return fromPage(path, '/contact-us', { title: 'Contact Us', description: '' })
    case ROUTES.about:
      return fromPage(path, '/about-us', { title: 'About Us', description: '' })
    case ROUTES.privacy:
      return fromPage(path, '/privacy-policy', { title: 'Privacy Policy', description: '' })
    case ROUTES.terms:
      return fromPage(path, '/terms-and-conditions', { title: 'Terms and Conditions', description: '' })
    case ROUTES.media:
      return fromPage(path, '/media', { title: 'Media', description: '' })
    case ROUTES.blogs:
      return fromPage(path, '/media/blogs', { title: 'Blogs', description: '' })
    case ROUTES.news:
      return fromPage(path, '/media/news', { title: 'News', description: '' })
  }
  if (PROPERTY_ROUTES.includes(path)) return fromProperty(root, path)
  if (BLOG_ROUTES.includes(path)) return fromBlog(root, path, siteUrl)
  return null
}

/** Every route the build writes a page for. */
export const ALL_ROUTES: readonly string[] = [
  ...new Set([...Object.values(ROUTES), ...PROPERTY_ROUTES, ...BLOG_ROUTES]),
]

const escape = (value: string) =>
  value.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

/** JSON inside <script>: a "</script>" in a string must not end the element. */
const jsonForScript = (value: object) => JSON.stringify(value).replace(/</g, '\\u003c')

/**
 * index.html with one route's head: its title and description replace the
 * template's, and the rest goes in before </head>.
 */
export function applyHead(html: string, head: Head, siteUrl: string | null): string {
  const url = siteUrl ? `${siteUrl}${head.path}` : null
  const indexable = Boolean(siteUrl) && !head.noindex
  const tags = [
    `<meta name="robots" content="${indexable ? 'index, follow' : 'noindex, nofollow'}" />`,
    url && indexable ? `<link rel="canonical" href="${escape(url)}" />` : '',
    `<meta property="og:type" content="${head.type}" />`,
    `<meta property="og:site_name" content="${escape(SITE_NAME)}" />`,
    `<meta property="og:locale" content="en_AE" />`,
    `<meta property="og:title" content="${escape(head.title)}" />`,
    head.description ? `<meta property="og:description" content="${escape(head.description)}" />` : '',
    url ? `<meta property="og:url" content="${escape(url)}" />` : '',
    head.image ? `<meta property="og:image" content="${escape(head.image.url)}" />` : '',
    head.image?.alt ? `<meta property="og:image:alt" content="${escape(head.image.alt)}" />` : '',
    `<meta name="twitter:card" content="summary_large_image" />`,
    SETTINGS.twitterHandle ? `<meta name="twitter:site" content="@${escape(SETTINGS.twitterHandle)}" />` : '',
    ...head.jsonLd.map((data) => `<script type="application/ld+json">${jsonForScript(data)}</script>`),
  ].filter(Boolean)

  return html
    .replace(/<title>[\s\S]*?<\/title>/, `<title>${escape(head.title)}</title>`)
    .replace(
      /<meta\s+name="description"[\s\S]*?\/>/,
      `<meta name="description" content="${escape(head.description)}" />`,
    )
    .replace('</head>', `    ${tags.join('\n    ')}\n  </head>`)
}

/** The 404 page: never indexed, whatever the build. */
export const NOT_FOUND: Head = {
  path: '/404',
  title: `Page not found | ${SITE_NAME}`,
  description: 'The page you were looking for has moved or no longer exists.',
  type: 'website',
  noindex: true,
  jsonLd: [],
}

export function sitemap(heads: Head[], siteUrl: string): string {
  const urls = heads
    .filter((head) => !head.noindex)
    .map(
      (head) =>
        `  <url><loc>${escape(`${siteUrl}${head.path}`)}</loc>${head.lastmod ? `<lastmod>${head.lastmod}</lastmod>` : ''}</url>`,
    )
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`
}

/**
 * robots.txt. In production, the live site's rules: AI training crawlers kept
 * out, everyone else in, and the sitemap named. Anywhere else, nobody in.
 */
export function robots(siteUrl: string | null): string {
  if (!siteUrl) return '# Not the production site: keep it out of search results.\nUser-agent: *\nDisallow: /\n'
  const blocked = ['GPTBot', 'ClaudeBot', 'CCBot', 'cohere-training-data-crawler', 'Google-Extended', 'Applebot-Extended']
  return [
    ...blocked.flatMap((agent) => [`User-agent: ${agent}`, 'Disallow: /', '']),
    'User-agent: *',
    'Allow: /',
    // Sanity Studio: a login screen, nothing to index.
    'Disallow: /studio/',
    '',
    `Sitemap: ${siteUrl}/sitemap.xml`,
    '',
  ].join('\n')
}
