/**
 * Site-wide content from the live site's Sanity dataset: settings (footer
 * links, handed-over projects), the About Us, Privacy Policy and Terms pages,
 * the Contact Us FAQ, each page's SEO fields, and the Media section (blogs and
 * news). Called by fetch-sanity.mjs, which owns fetching and saving. The query
 * and the shaping are src/lib/cms/site-query.mjs, shared with the Studio's
 * Pages tab.
 *
 * Written to src/content/site/:
 *   settings.json        footer links and the handed-over projects
 *   pages.json           About, Privacy, Terms, the FAQ, and SEO for every page
 *   media.json           every blog and news item, without blog bodies
 *   blogs/<slug>.json    one blog with its body, loaded only on its own page
 */
import { mkdir, readdir, rm } from 'node:fs/promises'
import { resolve } from 'node:path'

import { SITE_QUERY, shapeSite } from '../src/lib/cms/site-query.mjs'

export async function fetchSite({ run, save, outDir }) {
  const { settings, pages, blogs, media } = shapeSite(await run(SITE_QUERY))
  await mkdir(resolve(outDir, 'blogs'), { recursive: true })
  await save(resolve(outDir, 'settings.json'), settings)
  await save(resolve(outDir, 'pages.json'), pages)

  const blogFiles = new Set()
  for (const { body, ...card } of blogs) {
    const file = `${card.slug}.json`
    blogFiles.add(file)
    await save(resolve(outDir, 'blogs', file), { ...card, body })
  }
  for (const file of await readdir(resolve(outDir, 'blogs'))) {
    if (!blogFiles.has(file)) await rm(resolve(outDir, 'blogs', file))
  }
  // The blog addresses alone, for the router and the build's page list, which
  // must not pull every card into the main bundle.
  await save(resolve(outDir, 'blog-slugs.json'), blogs.map((blog) => blog.slug))
  await save(resolve(outDir, 'media.json'), media)

  return { blogs: blogs.length, news: media.news.length }
}
