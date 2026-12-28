/**
 * Turns a property saved from Sanity into the parts of `Property` it can fill.
 *
 * The page's components read only `Property`, so this is the one place that
 * knows Sanity's field names. How those parts are laid out on the page, and what
 * fills the slots Sanity has no field for, is decided in src/lib/property.ts.
 */
import type { FeatureIcon, FloorPlans, GallerySet, Location, Media } from '../property'
import { fileUrl, imageUrl, type SanityImage } from './sanity'
import { pinnedMapEmbed } from '../map-embed'
import { splitMarkers } from '../stega'

/** The shape scripts/fetch-sanity.mjs saves. */
export interface SanityProperty {
  _id: string
  _updatedAt: string
  title: string
  pathname: string
  city: string | null
  seoTitle: string | null
  seoDescription: string | null
  /** The short description shown on the live site's project cards. */
  excerpt: string[]
  hero: {
    title: string | null
    enableVideo: boolean | null
    videoSourceType: string | null
    video: string | null
    logo: SanityImage | null
    background: SanityImage | null
  }
  overview: {
    eyebrow: string | null
    title: string | null
    units: number | null
    propertyType: string | null
    bedrooms: string | null
    finishDate: string | null
    body: string[]
    image: SanityImage | null
    documents: { title: string; ref: string }[] | null
  }
  amenities: {
    eyebrow: string | null
    title: string | null
    items: { name: string }[]
  }
  gallery: {
    eyebrow: string | null
    title: string | null
    groups: { title: string; items: SanityImage[] }[]
  }
  location: {
    eyebrow: string | null
    title: string | null
    body: string | null
    mapEmbedUrl: string | null
    landmarks: { name: string; minutes: number }[]
  }
  interestForm: {
    background: SanityImage | null
  }
}

/**
 * Widest each image is drawn, in device pixels. The gallery's is what the
 * lightbox needs at full screen; the cards on the ring reuse the same file.
 */
const WIDTH = {
  poster: 1920,
  logo: 624,
  overview: 1600,
  gallery: 1920,
  background: 2400,
} as const

/**
 * Sanity stores each amenity's icon as an SVG drawn in a fixed grey, which
 * disappears on this dark theme. The design's own glyphs are used instead,
 * chosen by name. First match wins, so the more specific words come first.
 * Anything unmatched gets the lounge glyph.
 */
const AMENITY_ICONS: [RegExp, FeatureIcon][] = [
  [/cinema|theat/i, 'cinema'],
  [/padel|court|basketball|tennis|yoga|stretch|health club/i, 'wellness'],
  [/gym|fitness/i, 'gym'],
  [/pool|jacuzzi/i, 'pool'],
  [/beach/i, 'leisure'],
  [/sauna|steam|\bspa\b|salt therapy|vled/i, 'sauna'], // \bspa\b: not "Spaces"
  [/valet|concierge|reception|lobby|à la carte|marriott/i, 'concierge'],
  [/parking|garage|storage/i, 'parking'],
  [/bbq|barbecue|grill/i, 'bbq'],
  [/security|cctv/i, 'security'],
  [/child|kids|play/i, 'play'],
  [/gaming|games|entertain|event hall/i, 'entertainment'],
  [/retail|restaurant|caf[eé]|shop/i, 'shopping'],
  [/garden|landscap/i, 'leisure'],
  [/\bev\b|charging/i, 'ev'],
  [/smart|elevator/i, 'smart'],
  [/location/i, 'airport'],
]

const LANDMARK_ICONS: [RegExp, FeatureIcon][] = [
  [/health|wellness|hospital|clinic|medical/i, 'wellness'],
  [/airport/i, 'airport'],
  [/school|education|universit|college|academ/i, 'education'],
  [/entertain|museum|louvre|opera|burj|downtown|theme park/i, 'entertainment'],
  [/shop|mall|retail|souk|market|galleria/i, 'shopping'],
]

function iconFor(name: string, table: [RegExp, FeatureIcon][], fallback: FeatureIcon): FeatureIcon {
  return table.find(([pattern]) => pattern.test(name))?.[1] ?? fallback
}

/** "Studio, 1, 2, 3" as a list. Visual editing's markers ride on the last item (lib/stega). */
function bedroomsOf(value: string | null): string[] | null {
  if (!value) return null
  const { text, markers } = splitMarkers(value)
  const items = text.split(',').map((item) => item.trim()).filter(Boolean)
  if (items.length) items[items.length - 1] += markers
  return items
}

function slug(text: string): string {
  return text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
}

/**
 * The gallery has no captions in Sanity, only alt text like "Reem Eleven
 * Exterior 3". The card label drops the property's name from it: "Exterior 3".
 */
function galleryTitle(alt: string | null, propertyName: string, fallback: string): string {
  if (!alt) return fallback
  // Compared and cut without visual editing's markers, which go back on the
  // end (lib/stega).
  const { text, markers } = splitMarkers(alt)
  const name = splitMarkers(propertyName).text
  const short = text.toLowerCase().startsWith(name.toLowerCase()) ? text.slice(name.length).trim() : text
  return short ? short + markers : fallback
}

/**
 * A Google Maps embed URL carries the pin's name and position in its `pb`
 * parameter (`!2s<name>`, `!2d<lng>`, `!3d<lat>`). Read back out, they give the
 * shareable link the map opens when pressed, which Sanity has no field for.
 */
function mapDetails(embedUrl: string | null, fallbackName: string) {
  if (!embedUrl) return null
  const lng = /!2d(-?\d+(?:\.\d+)?)/.exec(embedUrl)?.[1]
  const lat = /!3d(-?\d+(?:\.\d+)?)/.exec(embedUrl)?.[1]
  const pinned = /!2s([^!]+)/.exec(embedUrl)?.[1]
  const name = pinned ? decodeURIComponent(pinned.replace(/\+/g, ' ')) : fallbackName
  if (!lng || !lat) return null

  const latN = Number(lat)
  const lngN = Number(lng)
  const coordinates = `${Math.abs(latN).toFixed(4)}° ${latN >= 0 ? 'N' : 'S'}, ${Math.abs(lngN).toFixed(4)}° ${lngN >= 0 ? 'E' : 'W'}`
  // A query by name finds the place's own listing; the coordinates alone would
  // drop a bare pin.
  const linkUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(name)}`
  return { coordinates, linkUrl }
}

export function fromSanity(doc: SanityProperty) {
  const { hero, overview, amenities, gallery, location, interestForm } = doc
  const name = doc.title

  if (!hero.background) throw new Error(`${name}: Sanity has no hero background image`)

  const poster = imageUrl(hero.background.ref, { width: WIDTH.poster })
  const heroAlt = hero.background.alt ?? name

  // The live page plays the video only when the hero is set to; otherwise it
  // shows the background image. The same switch decides here.
  const primaryMedia: Media =
    hero.enableVideo && hero.video
      ? { kind: 'video', mp4: fileUrl(hero.video), poster, alt: heroAlt }
      : { kind: 'image', src: poster, alt: heroAlt }

  const gallerySets: GallerySet[] = gallery.groups
    .filter((group) => group.items.length > 0)
    .map((group) => ({
      id: slug(group.title),
      label: group.title,
      items: group.items.map((item, index) => ({
        kind: 'image' as const,
        src: imageUrl(item.ref, { width: WIDTH.gallery }),
        alt: item.alt ?? `${name} ${group.title} ${index + 1}`,
        title: galleryTitle(item.alt, name, `${group.title} ${index + 1}`),
      })),
    }))

  const downloads: FloorPlans['downloads'] = (overview.documents ?? []).map((document) => ({
    label: document.title,
    requestLabel: document.title.replace(/^download/i, 'Request'),
    url: fileUrl(document.ref),
  }))

  const highlights: Location['highlights'] = location.landmarks.map((landmark) => ({
    label: landmark.name,
    minutes: landmark.minutes,
    icon: iconFor(landmark.name, LANDMARK_ICONS, 'leisure'),
  }))

  /** A photograph for sections that need a backdrop Sanity has no field for. */
  const exterior = gallery.groups.find((group) => /ext/i.test(group.title))?.items ?? []
  const backdrop = exterior[1] ?? exterior[0] ?? gallery.groups[0]?.items[0] ?? null

  return {
    name,
    pathname: doc.pathname,
    city: doc.city,
    excerpt: doc.excerpt,
    tagline: hero.title,
    logo: hero.logo ? imageUrl(hero.logo.ref, { width: WIDTH.logo }) : null,
    primaryMedia,
    overview: {
      body: overview.body,
      image: overview.image
        ? { src: imageUrl(overview.image.ref, { width: WIDTH.overview }), alt: overview.image.alt ?? name }
        : null,
      units: overview.units,
      propertyType: overview.propertyType,
      bedrooms: bedroomsOf(overview.bedrooms),
      finishDate: overview.finishDate,
    },
    amenities: {
      title: amenities.title,
      items: amenities.items.map((item) => ({
        name: item.name,
        icon: iconFor(item.name, AMENITY_ICONS, 'lounge'),
      })),
    },
    gallery: {
      title: gallery.title,
      sets: gallerySets,
    },
    backdrop: backdrop
      ? { src: imageUrl(backdrop.ref, { width: WIDTH.background }), alt: backdrop.alt ?? name }
      : null,
    location: {
      kicker: location.eyebrow,
      title: location.title,
      body: location.body,
      mapEmbedUrl: location.mapEmbedUrl && pinnedMapEmbed(location.mapEmbedUrl),
      map: mapDetails(location.mapEmbedUrl, name),
      highlights,
    },
    downloads,
    contactImage: interestForm.background
      ? {
          src: imageUrl(interestForm.background.ref, { width: WIDTH.background }),
          alt: interestForm.background.alt ?? name,
        }
      : null,
  }
}

export type CmsProperty = ReturnType<typeof fromSanity>
