import type { HeroContent } from '../components/scroll-story/ScrollStoryV3'
import { fileUrl, imageUrl } from './cms/sanity'
import { HOME_COPY } from './home-copy'
import { propertyLinkFor } from './routes'
import { perSite, useSiteData, type FramedImage, type HomeDoc } from './site-data'
import { stripMarkers } from './stega'

/**
 * The home page's copy and its portfolio.
 *
 * Separate from `property.ts` because the two answer different questions: that
 * file describes one building, this one describes the house that builds them.
 *
 * Edited in Sanity, in the Home Page document (schemaTypes/documents/
 * homePage.ts), and live in the Studio's Pages tab. Until that document is
 * published, and for any field left empty in it, the page shows the copy in
 * lib/home-copy.ts, with the photographs and film kept in public/.
 */

const asset = (file: string) => `${import.meta.env.BASE_URL}${file}`

/** A project's cover, from its own folder — see docs/property-photos.md. */
const cover = (emirate: string, slug: string) => asset(`properties/${emirate}/${slug}/cover/cover.webp`)

/**
 * The built-in covers, by portfolio item key (the key survives a rename in
 * Sanity). Used until a photograph is uploaded for the item.
 *
 * Covers live in public/properties/<emirate>/<slug>/cover/, converted to WebP
 * at 1400px on the long edge; the full-size originals are kept in originals/,
 * which git ignores. Seamont's is still the home hero's plate.
 *
 * TODO(asset): St. Regis Residences' cover is 936×554 — enough for the menu,
 * a little soft on the portfolio plate on a retina screen.
 */
const COVERS: Record<string, { src: string; position?: string }> = {
  // From Sanity: the cover the live site uses for this property.
  'ritz-carlton-residences': {
    src: imageUrl('image-534dcf9a79659a1d4614b37e3a171931c54d4243-1000x1000-png', { width: 1000 }),
  },
  seamont: { src: asset('Seamont.webp') },
  'st-regis-residences': { src: cover('abu-dhabi', 'st-regis-residences') },
  // The building fills the right-hand half; a centred crop would be mostly
  // sky and water.
  'saas-heights': { src: cover('abu-dhabi', 'saas-heights'), position: '85% 50%' },
  'reem-eleven': { src: cover('abu-dhabi', 'reem-eleven') },
  'reem-eight': { src: cover('abu-dhabi', 'reem-eight') },
  'reem-nine': { src: cover('abu-dhabi', 'reem-nine') },
  'reem-five': { src: cover('abu-dhabi', 'reem-five') },
  'one-reem-island': { src: cover('abu-dhabi', 'one-reem-island') },
  'saas-hills': { src: cover('dubai', 'saas-hills') },
  'saas-tower': { src: cover('dubai', 'saas-tower') },
}

const DEFAULT_ALT = new Map(
  HOME_COPY.portfolio.groups.flatMap((group) => group.items.map((item) => [item.key, item.alt] as const)),
)

export interface PropertyItem {
  /** Stable: the item's key in Sanity. For React keys and the built-in cover. */
  id: string
  name: string
  /**
   * `null` where no photography of this building exists. It renders as a
   * branded plate (see components/ProjectImage) rather than borrowing another
   * building's photograph.
   */
  image: {
    src: string
    alt: string
    /**
     * Where the crop centres, as a CSS object-position. Every use of a cover
     * is a tall portrait frame, so a landscape photograph loses its sides.
     */
    position?: string
  } | null
  /** Its page here, or its own website. `null` renders the card unlinked. */
  href: string | null
  /** One sentence for the Our Projects page. */
  summary: string
}

/** One emirate's worth of properties. */
export interface PropertyGroup {
  /** Stable, marker-free: for filters and React keys. */
  id: string
  place: string
  items: PropertyItem[]
}

export interface Figure {
  value: string
  label: string
  detail: string
  /** What the value counts up to, or null for a value that is not a number. */
  count: number | null
  from: number
  suffix: string
}

/** Text, or the fallback when it is unset or empty (markers alone are empty). */
const text = (value: string | null | undefined, fallback: string) =>
  value && stripMarkers(value).trim() ? value : fallback

/** A list's entries that have text, or the fallback when none do. */
function lines(value: (string | null | undefined)[] | null | undefined, fallback: string[]): string[] {
  const kept = (value ?? []).filter((line): line is string => Boolean(line && stripMarkers(line).trim()))
  return kept.length ? kept : fallback
}

/** A Sanity hotspot as a CSS object-position. */
const positionOf = (hotspot: NonNullable<FramedImage>['hotspot']) =>
  hotspot ? `${Math.round(hotspot.x * 100)}% ${Math.round(hotspot.y * 100)}%` : undefined

/**
 * A figure, with its count-up read from the value: "900+" counts to 900 and
 * keeps the "+"; a year ("2011") counts from fifteen years before rather than
 * from zero. Read from the text without visual editing's markers.
 */
function figureOf(value: string, label: string, detail: string): Figure {
  const match = /^(\d+)(.*)$/.exec(stripMarkers(value).trim())
  const count = match ? Number(match[1]) : null
  return {
    value,
    label,
    detail,
    count,
    from: count !== null && count >= 1000 ? count - 15 : 0,
    suffix: match ? match[2] : '',
  }
}

/** A property's link: its page here (with the site's trailing slash), or its own website. */
function linkOf(property: { path?: string | null; externalUrl?: string | null } | null | undefined, name: string) {
  if (property?.path) return `${property.path.replace(/\/$/, '')}/`
  if (property?.externalUrl) return property.externalUrl
  return propertyLinkFor(stripMarkers(name))
}

type DocItem = NonNullable<NonNullable<NonNullable<NonNullable<HomeDoc['portfolio']>['groups']>[number]['items']>[number]>

function itemOf(item: DocItem): PropertyItem {
  const name = text(item.name, item.property?.title ?? '')
  const fallback = COVERS[item._key]
  const alt = text(item.alt, DEFAULT_ALT.get(item._key) ?? stripMarkers(name))
  const image = item.image?.ref
    ? { src: imageUrl(item.image.ref, { width: 1400 }), alt, position: positionOf(item.image.hotspot) }
    : fallback
      ? { src: fallback.src, alt, position: fallback.position }
      : null
  return { id: item._key, name, image, href: linkOf(item.property, name), summary: text(item.summary, '') }
}

/** The portfolio as written in lib/home-copy, for before the document is published. */
const DEFAULT_GROUPS: PropertyGroup[] = HOME_COPY.portfolio.groups.map((group) => ({
  id: group.key,
  place: group.place,
  items: group.items.map((item) => ({
    id: item.key,
    name: item.name,
    summary: item.summary,
    image: COVERS[item.key] ? { ...COVERS[item.key], alt: item.alt } : null,
    href: propertyLinkFor(item.name),
  })),
}))

function groupsOf(doc: HomeDoc | null): PropertyGroup[] {
  const groups = (doc?.portfolio?.groups ?? [])
    .map((group) => ({
      // A filter and React key: never the visible text, which carries markers
      // in the Pages tab and changes as it is edited.
      id: group._key,
      place: text(group.place, ''),
      items: (group.items ?? []).filter((item) => item?._key && (item.name || item.property?.title)).map(itemOf),
    }))
    .filter((group) => group.items.length)
  return groups.length ? groups : DEFAULT_GROUPS
}

function companyFrom(doc: HomeDoc | null) {
  const copy = HOME_COPY
  const hero = doc?.hero
  const intro = doc?.introduction
  const portfolio = doc?.portfolio
  const displayLines = lines(hero?.displayLines, copy.hero.displayLines)

  const heading = (intro?.heading ?? [])
    .filter((part) => part.text && stripMarkers(part.text).trim())
    .map((part) => ({ text: part.text as string, italic: Boolean(part.italic) }))
  const figures = (intro?.figures ?? []).filter((figure) => figure.value && figure.label)

  return {
    /**
     * The hero, in the shape the property hero component takes: same layout,
     * same scrim, same animation, only the content differs.
     *
     * The built-in film is the Seamont reel cut for a background loop (from the
     * 90s master kept in originals/home/hero/, which git ignores): trimmed to
     * 3.5s–75.5s to drop the title and end cards, cropped out of its letterbox,
     * audio removed. 1600×680 for desktop, a centre-cropped 960×720 for phones;
     * the poster is the cut's first frame.
     */
    hero: {
      eyebrow: text(hero?.eyebrow, copy.hero.eyebrow),
      place: { name: text(hero?.placeName, copy.hero.placeName), detail: text(hero?.placeDetail, copy.hero.placeDetail) },
      displayLines,
      name: displayLines.map((line) => stripMarkers(line).trim()).join(' '),
      /* No standfirst: under SAAS / PROPERTIES the name would be the title
         printed twice. */
      standfirst: false,
      summary: text(hero?.summary, copy.hero.summary),
      scrollHint: text(hero?.scrollHint, copy.hero.scrollHint),
      media: {
        kind: 'video',
        mp4: hero?.video ? fileUrl(hero.video) : asset('home/hero/hero-1600.mp4'),
        // An uploaded film without a phone cut plays the same file everywhere.
        mp4Mobile: hero?.videoMobile
          ? fileUrl(hero.videoMobile)
          : hero?.video
            ? undefined
            : asset('home/hero/hero-960.mp4'),
        poster: hero?.poster ? imageUrl(hero.poster, { width: 1600 }) : asset('home/hero/hero-poster.webp'),
        alt: text(hero?.alt, copy.hero.alt),
      },
    } satisfies HeroContent,

    introduction: {
      caption: text(intro?.caption, copy.introduction.caption),
      heading: heading.length ? heading : copy.introduction.heading,
      body: lines(intro?.body, copy.introduction.body),
      /** Read as a row beneath the copy; each counts up into place. */
      figures: figures.length
        ? figures.map((f) => figureOf(f.value as string, f.label as string, text(f.detail, '')))
        : copy.introduction.figures.map((f) => figureOf(f.value, f.label, f.detail)),
    },

    /**
     * The portfolio, grouped by emirate. It drives the home page's section,
     * the menu's Projects panel and the Our Projects page, so the three never
     * list different buildings.
     *
     * Deliberately no status: labelling three of five "handed over" reads as
     * a disclaimer rather than as a portfolio.
     */
    properties: {
      caption: text(portfolio?.caption, copy.portfolio.caption),
      heading: text(portfolio?.heading, copy.portfolio.heading),
      intro: text(portfolio?.intro, copy.portfolio.intro),
      groups: groupsOf(doc),
    },
  }
}

export type Company = ReturnType<typeof companyFrom>

export const companyOf = perSite(({ pages }) => companyFrom(pages.home))

/** The home page's content, live in the Studio's Pages tab. */
export const useCompany = () => companyOf(useSiteData())

export interface PortfolioEntry {
  item: PropertyItem
  place: string
  /** The group's id, for filtering by emirate. */
  groupId: string
  /** "01", "02"…: numbered once, so a project keeps its number across groups and filters. */
  number: string
}

/** Every project in menu order, with its emirate and number. */
export const portfolioOf = perSite((site): PortfolioEntry[] =>
  companyOf(site).properties.groups
    .flatMap((group) => group.items.map((item) => ({ item, place: group.place, groupId: group.id })))
    .map((entry, i) => ({ ...entry, number: String(i + 1).padStart(2, '0') })),
)

export const usePortfolio = () => portfolioOf(useSiteData())
