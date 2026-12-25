/**
 * The property query and the clean-up of its result, shared by the build
 * (scripts/fetch-sanity.mjs, which saves the result to src/content/sanity/)
 * and by the Studio's Pages tab (src/preview/, which runs the same query live
 * against the editor's drafts). One shape, so a property page renders the same
 * from either.
 *
 * Plain JavaScript, because the build script runs in Node without a compile
 * step; property-query.d.mts gives the site its types. `clean` and `HIDDEN`
 * are shared with site-query.mjs.
 */

/**
 * One property, as the page needs it. Takes the live page's sections and gives each a fixed shape. References are
 * resolved here: amenity and landmark names, not ids. Assets stay as refs,
 * because the URL, size and format are chosen where each one is used.
 */
export const PROPERTY_PROJECTION = /* groq */ `{
  _id,
  _updatedAt,
  title,
  "pathname": pathname.current,
  city,
  seoTitle,
  seoDescription,
  "excerpt": excerpt.content,
  "hero": sectionsBody[_type == "section.propertyHero"][0]{
    "title": propertyHeroTitle,
    enableVideo,
    videoSourceType,
    "video": videoFile.asset._ref,
    "logo": logoImg{ "ref": asset._ref, "alt": alternativeText },
    "background": propertyBackgroundImage{ "ref": asset._ref, "alt": alternativeText }
  },
  "overview": sectionsBody[_type == "section.propertyOverview"][0]{
    eyebrow,
    title,
    units,
    propertyType,
    bedrooms,
    "finishDate": propertyFinishDate,
    "body": overviewBody.content,
    "image": overviewImage{ "ref": asset._ref, "alt": alternativeText },
    "documents": links[_type == "fileLink"]{ title, "ref": file.asset._ref }
  },
  "amenities": sectionsBody[_type == "section.propertyAmenities"][0]{
    eyebrow,
    title,
    // The property's own name for an amenity wins over the shared record's,
    // as on the live page: the record says "Pool", Reem Eleven "Infinity Pool".
    "items": amenities[]{ "name": coalesce(amenityName, amenity->name) }
  },
  "gallery": sectionsBody[_type == "section.propertyGallery"][0]{
    eyebrow,
    "title": galleryTitle,
    "groups": gallery[]{
      title,
      "items": groupMedia[]{ "ref": image.asset._ref, "alt": image.alt }
    }
  },
  "location": sectionsBody[_type == "section.propertyLocation"][0]{
    eyebrow,
    title,
    body,
    "mapEmbedUrl": googlemapurl,
    "landmarks": landmarks[]{ "name": landmark->name, minutes }
  },
  "interestForm": sectionsBody[_type == "section.interestForm"][0]{
    "background": backgroundImage{ "ref": asset._ref, "alt": alternativeText }
  }
}`

/** Every property with a page here, for the build. */
export const PROPERTIES_QUERY = /* groq */ `
*[_type == "properties" && linkType == "internal" && defined(pathname.current)] | order(title asc)${PROPERTY_PROJECTION}`

/** One property by its document id, for the Pages tab. */
export const PROPERTY_BY_ID_QUERY = /* groq */ `*[_type == "properties" && _id == $id][0]${PROPERTY_PROJECTION}`

/**
 * Sanity's visual editing hides source maps in text as runs of zero-width
 * characters. They should never be stored, but some are: the gallery's
 * "Interior" title holds over a thousand. Invisible on screen, they still
 * break string comparisons and pad every label, so they are removed here.
 */
export const HIDDEN = /[\u200B-\u200D\u2060-\u2064\uFEFF]/g
const MARKER = /[\u200B-\u200D\u2060-\u2064\uFEFF]+$/
const DIGIT = { '\u200B': '0', '\u200C': '1', '\u200D': '2', '\uFEFF': '3' }

/** Whether hidden characters are one whole marker: four U+200B, then JSON at four characters a byte. */
function isMarker(run) {
  if (!run.startsWith('\u200B\u200B\u200B\u200B') || run.length % 4) return false
  let json = ''
  for (let i = 4; i < run.length; i += 4) {
    const digits = [...run.slice(i, i + 4)].map((ch) => DIGIT[ch])
    if (digits.includes(undefined)) return false
    json += String.fromCharCode(parseInt(digits.join(''), 4))
  }
  try {
    JSON.parse(json.split('\0')[0])
    return true
  } catch {
    return false
  }
}

/**
 * The marker the client added at the end of a string. Content pasted from a
 * preview can carry an old, broken one, which would run into it and spoil
 * both; the last whole marker in the run is the client's.
 */
function markerOf(value) {
  const run = value.match(MARKER)?.[0] ?? ''
  for (let i = run.indexOf('\u200B\u200B\u200B\u200B'); i !== -1; i = run.indexOf('\u200B\u200B\u200B\u200B', i + 1)) {
    if (isMarker(run.slice(i))) return { marker: run.slice(i), at: value.length - run.length + i }
  }
  return { marker: '', at: value.length }
}

/**
 * Fields the code reads rather than shows: addresses, links, asset refs, dates,
 * switches, and rich text's structure. In the Pages tab every other string
 * keeps the hidden characters, because there they are the click-to-edit links;
 * these never do, because a hidden character in a ref or an address breaks it.
 * Shared with site-query.mjs, whose fields are the second line.
 */
const STRUCTURAL = new Set([
  '_id', '_updatedAt', 'pathname', 'city', 'ref', 'video', 'videoSourceType', 'mapEmbedUrl',
  '_key', '_type', 'style', 'listItem', 'marks', 'href', 'path', 'url', 'externalLink', 'releaseDate', 'schemaMarkup',
  'externalUrl', 'videoMobile', 'poster', 'mapType', 'googlemapurl', 'cardUrl', 'phoneNumber', 'whatsappNumber', 'italic',
])

/**
 * Removes the hidden characters (and surrounding spaces) from every string.
 * With `keepStega`, every other string keeps the run at its end, which is the
 * visual-editing marker, and nothing is trimmed: a trim would cut the marker's
 * last character. Hidden characters elsewhere in it are stray ones typed into
 * the content, which the build drops and which would confuse the marker.
 */
export function clean(value, key, { keepStega = false } = {}) {
  if (typeof value === 'string') {
    if (keepStega && !STRUCTURAL.has(key)) {
      const { marker, at } = markerOf(value)
      return value.slice(0, at).replace(HIDDEN, '') + marker
    }
    // A rich-text span's `text` keeps its own spaces: "The " + "bold" + " word"
    // trimmed would run together as "Theboldword".
    return key === 'text' ? value.replace(HIDDEN, '') : value.replace(HIDDEN, '').trim()
  }
  // A list under a structural field (rich text's `marks`) is structural too.
  if (Array.isArray(value)) return value.map((item) => clean(item, STRUCTURAL.has(key) ? key : undefined, { keepStega }))
  if (value && typeof value === 'object') {
    return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, clean(v, k, { keepStega })]))
  }
  return value
}

/** Portable Text blocks to plain paragraphs. The page has no rich text. */
function paragraphs(blocks) {
  if (!Array.isArray(blocks)) return []
  return blocks
    .filter((block) => block?._type === 'block')
    .map((block) => (block.children ?? []).map((child) => child.text ?? '').join('').trim())
    .filter((text) => text.length > 0)
}

/**
 * A raw query result in the shape the page reads (SanityProperty in
 * lib/cms/property.ts). `keepStega` for the Pages tab; see `clean`.
 */
export function normalizeProperty(raw, { keepStega = false } = {}) {
  const doc = clean(raw, undefined, { keepStega })
  doc.excerpt = paragraphs(doc.excerpt)
  doc.overview = { ...doc.overview, body: paragraphs(doc.overview?.body) }
  // Gallery items without an image (a video entry, say, if the schema grows
  // one) are dropped rather than shipped as broken cards.
  doc.gallery = {
    ...doc.gallery,
    groups: (doc.gallery?.groups ?? []).map((group) => ({
      ...group,
      items: (group.items ?? []).filter((item) => item.ref),
    })),
  }
  return doc
}
