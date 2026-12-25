/**
 * Pulls property content from the live site's Sanity dataset and saves it as
 * JSON in src/content/sanity/, which the page imports at build time.
 *
 * Runs before `npm run dev` and `npm run build` (see package.json). Why at build
 * time rather than in the visitor's browser:
 *  - Sanity refuses browser requests from origins not on its CORS list (both
 *    localhost and GitHub Pages get a 403 today), and this needs no change there.
 *  - The content is in the bundle from the first paint: no loading flash, and
 *    nothing for search engines to miss.
 *  - The site keeps working if Sanity is down.
 *
 * Every property with a page on the live site is fetched: a property added in
 * the Studio gets a page here on the next build, with no code change. Each is
 * saved as <slug>.json, and index.json lists them for the router and the
 * portfolio, which need the names and addresses but not the content.
 *
 * Properties that have their own website (Ritz-Carlton and St. Regis
 * Residences) have no page here; index.json lists them with that website's
 * address, so the portfolio links out to it.
 *
 * The saved JSON is committed. If Sanity cannot be reached, the last snapshot is
 * kept and the build carries on, so working offline still works. The build
 * fails only if there is no snapshot at all.
 *
 *   node scripts/fetch-sanity.mjs
 */
import { mkdir, readdir, readFile, rm, writeFile } from 'node:fs/promises'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { fetchSite } from './sanity-site.mjs'
import { PROPERTIES_QUERY, clean, normalizeProperty } from '../src/lib/cms/property-query.mjs'

// Same project and dataset as saasproperties.com. Keep in step with
// src/lib/cms/sanity.ts.
const PROJECT_ID = 'w2rp7oel'
const DATASET = 'production'
const API_VERSION = '2024-01-01'

const OUT_DIR = resolve(dirname(fileURLToPath(import.meta.url)), '../src/content/sanity')
const SITE_DIR = resolve(dirname(fileURLToPath(import.meta.url)), '../src/content/site')

/** The property's address on this site: the last part of its live pathname. */
const slugOf = (pathname) => pathname.split('/').filter(Boolean).at(-1)

const EXTERNAL_QUERY = /* groq */ `
*[_type == "properties" && linkType == "external" && defined(externalURL)] | order(title asc){
  title,
  city,
  "externalUrl": externalURL
}`

async function run(groq) {
  const url = new URL(`https://${PROJECT_ID}.apicdn.sanity.io/v${API_VERSION}/data/query/${DATASET}`)
  url.searchParams.set('query', groq)
  const response = await fetch(url, { signal: AbortSignal.timeout(15_000) })
  if (!response.ok) throw new Error(`Sanity answered ${response.status} ${response.statusText}`)
  const { result } = await response.json()
  return result
}

async function query() {
  const result = await run(PROPERTIES_QUERY)
  if (!Array.isArray(result) || result.length === 0) throw new Error('no properties returned')
  return result.map((raw) => normalizeProperty(raw))
}

/** Writes a file only when its content changed, so an unchanged run leaves git clean. */
async function save(target, value) {
  const json = `${JSON.stringify(value, null, 2)}\n`
  const previous = await readFile(target, 'utf8').catch(() => null)
  if (previous === json) return false
  await writeFile(target, json)
  return true
}

try {
  const docs = await query()
  await mkdir(OUT_DIR, { recursive: true })

  const index = []
  for (const doc of docs) {
    const slug = slugOf(doc.pathname)
    index.push({ slug, title: doc.title, pathname: doc.pathname, city: doc.city, externalUrl: null })
    const changed = await save(resolve(OUT_DIR, `${slug}.json`), doc)
    console.log(`sanity: ${slug} ${changed ? `updated (edited ${doc._updatedAt})` : 'unchanged'}`)
  }
  for (const external of clean(await run(EXTERNAL_QUERY))) {
    index.push({ slug: null, title: external.title, pathname: null, city: external.city, externalUrl: external.externalUrl })
  }
  await save(resolve(OUT_DIR, 'index.json'), index)

  // A property taken off the live site loses its page here too.
  const keep = new Set([...index.filter(({ slug }) => slug).map(({ slug }) => `${slug}.json`), 'index.json'])
  for (const file of await readdir(OUT_DIR)) {
    if (file.endsWith('.json') && !keep.has(file)) {
      await rm(resolve(OUT_DIR, file))
      console.log(`sanity: ${file} removed (no longer on the live site)`)
    }
  }
} catch (error) {
  const saved = await readFile(resolve(OUT_DIR, 'index.json'), 'utf8').catch(() => null)
  if (saved) {
    console.warn(`sanity: not refreshed (${error.message}); keeping the saved copies`)
  } else {
    console.error(`sanity: failed (${error.message}) and there are no saved copies`)
    process.exit(1)
  }
}

// Site-wide content: settings, the info pages, the FAQ and Media. Its own
// attempt, with the same rule: keep the saved copies if Sanity can't be reached.
try {
  const { blogs, news } = await fetchSite({ run, save, outDir: SITE_DIR })
  console.log(`sanity: site content refreshed (${blogs} blogs, ${news} news)`)
} catch (error) {
  const saved = await readFile(resolve(SITE_DIR, 'pages.json'), 'utf8').catch(() => null)
  if (saved) {
    console.warn(`sanity: site content not refreshed (${error.message}); keeping the saved copies`)
  } else {
    console.error(`sanity: site content failed (${error.message}) and there are no saved copies`)
    process.exit(1)
  }
}
