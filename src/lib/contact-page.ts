import type { HeroContent } from '../components/scroll-story/ScrollStoryV3'
import { LEASING_URL } from './content'
import { ROUTES } from './routes'
import { imageUrl } from './cms/sanity'
import { CONTACT_COPY } from './home-copy'
import { pinnedMapEmbed } from './map-embed'
import { perSite, useSiteData, type SiteData } from './site-data'
import { splitMarkers, stripMarkers } from './stega'

const asset = (file: string) => `${import.meta.env.BASE_URL}${file}`

export interface OpeningHours {
  days: string
  opens: string
  /** Empty when the hours are one span of text that could not be split. */
  closes: string
}

/** A phone number as shown, and as a tel: link wants it (no visual-editing markers). */
export interface Phone {
  display: string
  tel: string
}

/** An email address as shown, and as a mailto: link wants it. */
export interface Email {
  display: string
  address: string
}

export interface Gallery {
  id: string
  emirate: string
  name: string
  address: string
  phone: Phone
  email: Email
  hours: OpeningHours[]
  map: {
    /** The map drawn on the page. */
    embed: string
    /** The gallery on Google Maps. */
    view: string
    directions: string
  }
}

const maps = {
  embed: (q: string) => `https://maps.google.com/maps?q=${encodeURIComponent(q)}&z=16&output=embed`,
  view: (q: string) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q)}`,
  directions: (q: string) => `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(q)}`,
}

// --- Contact details and galleries ----------------------------------------
//
// From the live site's Contact Us page in Sanity: its "Contact Form" section
// (the Get in touch block) and its "Contact Locations" section (the two sales
// galleries). Shared with the live site, so the two cannot disagree about a
// number or an opening hour: an edit there changes both. Live in the Studio's
// Pages tab. The values below, as supplied by the business, are the fallback
// for any field left empty.

const PHONE: Phone = { display: '+971-800-27', tel: '+97180027' }
const EMAIL: Email = { display: 'info@saasproperties.com', address: 'info@saasproperties.com' }
const WEEK_HOURS: OpeningHours[] = [
  { days: 'Monday to Thursday', opens: '9:00 AM', closes: '6:00 PM' },
  { days: 'Friday', opens: '10:00 AM', closes: '4:00 PM' },
]

interface GalleryDefaults {
  id: string
  emirate: string
  name: string
  address: string
  hours: OpeningHours[]
  /**
   * What Google Maps is asked to find while the address is this one: the
   * building and street, which it places more reliably than the full line.
   */
  mapQuery: string
}

const DEFAULT_GALLERIES: Record<'abuDhabi' | 'dubai', GalleryDefaults> = {
  abuDhabi: {
    id: 'abu-dhabi',
    emirate: 'Abu Dhabi',
    name: 'SAAS Abu Dhabi Sales Gallery',
    address: 'One Reem Island Building, Al Reema Street, Al Reem Island, Shams Abu Dhabi, Abu Dhabi',
    hours: [
      { days: 'Monday to Thursday', opens: '9:00 AM', closes: '7:00 PM' },
      { days: 'Friday', opens: '10:00 AM', closes: '4:00 PM' },
    ],
    mapQuery: 'One Reem Island, Al Reema Street, Al Reem Island, Abu Dhabi',
  },
  dubai: {
    id: 'dubai',
    emirate: 'Dubai',
    name: 'SAAS Dubai Sales Gallery',
    address: 'SAAS Tower, Burj Khalifa Street, Business Bay, Dubai',
    hours: WEEK_HOURS,
    mapQuery: 'SAAS Tower, Burj Khalifa Street, Business Bay, Dubai',
  },
}

/** The live site's fields, as the site query returns them (lib/cms/site-query). */
type HoursDoc = { workingDays?: string | null; workingHours?: string | null; fridayHours?: string | null }
type DetailsDoc = HoursDoc & {
  eyebrow?: string | null
  title?: string | null
  description?: string | null
  phone?: string | null
  email?: string | null
}
type GalleryDoc = HoursDoc & {
  cardTitle?: string | null
  address?: string | null
  phone?: string | null
  email?: string | null
  mapType?: string | null
  googlemapurl?: string | null
  cardUrl?: string | null
}
type ContactDoc = {
  details?: DetailsDoc | null
  galleries?: { abuDhabi?: GalleryDoc | null; dubai?: GalleryDoc | null } | null
}

/** Text, or the fallback when it is unset or empty (markers alone are empty). */
const text = (value: string | null | undefined, fallback: string) =>
  value && stripMarkers(value).trim() ? value : fallback

/** "+971-800-27" → tel "+97180027". */
function phoneOf(value: string | null | undefined, fallback: Phone): Phone {
  const digits = stripMarkers(value ?? '').replace(/\D/g, '')
  return value && digits ? { display: value, tel: `+${digits}` } : fallback
}

function emailOf(value: string | null | undefined, fallback: Email): Email {
  const address = stripMarkers(value ?? '').trim()
  return value && address.includes('@') ? { display: value, address } : fallback
}

/**
 * "9:00 AM | 6:00 PM", as the live site stores hours (or "9:00 AM to 6:00 PM",
 * as its field help suggests), into opening and closing times. The markers
 * stay on the end, so splitting the text cannot cut them.
 */
function timesOf(value: string): { opens: string; closes: string } {
  const { text: plain, markers } = splitMarkers(value)
  const [opens, ...rest] = plain.split(/\s*(?:\||–|—|\s-\s|\bto\b)\s*/i)
  const closes = rest.join(' ').trim()
  return closes ? { opens: opens.trim(), closes: closes + markers } : { opens: opens.trim() + markers, closes: '' }
}

const filled = (value: string | null | undefined): value is string => Boolean(value && stripMarkers(value).trim())

/** The weekday row, then Friday's, as the live site sets them. */
function hoursOf(doc: HoursDoc | null | undefined, fallback: OpeningHours[]): OpeningHours[] {
  if (!filled(doc?.workingHours)) return fallback
  const rows: OpeningHours[] = [{ days: text(doc.workingDays, fallback[0]?.days ?? ''), ...timesOf(doc.workingHours) }]
  if (filled(doc.fridayHours)) rows.push({ days: 'Friday', ...timesOf(doc.fridayHours) })
  return rows
}

const normal = (value: string) => stripMarkers(value).toLowerCase().replace(/[^a-z0-9]/g, '')

function galleryOf(doc: GalleryDoc | null | undefined, fallback: GalleryDefaults): Gallery {
  const address = text(doc?.address, fallback.address)
  // Once the address is no longer the one the query was written for (the
  // gallery has moved), the address itself is the search.
  const query = normal(address) === normal(fallback.address) ? fallback.mapQuery : stripMarkers(address).trim()
  // The live site's own map and map link, when it has them.
  const embed =
    doc?.mapType !== 'image' && doc?.googlemapurl?.startsWith('https://www.google.com/maps/embed')
      ? pinnedMapEmbed(doc.googlemapurl)
      : maps.embed(query)
  const view = doc?.cardUrl?.startsWith('https://') ? doc.cardUrl : maps.view(query)
  return {
    id: fallback.id,
    emirate: fallback.emirate,
    name: text(doc?.cardTitle, fallback.name),
    address,
    phone: phoneOf(doc?.phone, PHONE),
    email: emailOf(doc?.email, EMAIL),
    hours: hoursOf(doc, fallback.hours),
    map: { embed, view, directions: maps.directions(query) },
  }
}

const sameHours = (a: OpeningHours[], b: OpeningHours[]) =>
  a.length === b.length &&
  a.every((row, i) => normal(row.days + row.opens + row.closes) === normal(b[i].days + b[i].opens + b[i].closes))

const spoken = (hours: OpeningHours[]) =>
  hours
    .map((row) => stripMarkers(`${row.days}, ${row.opens}${row.closes ? ` to ${row.closes}` : ''}`).trim())
    .join(', and ')

/**
 * The FAQ's two answers about the galleries. Written by hand for the details
 * as supplied; once those change in Sanity, said again from the new details,
 * so the FAQ never contradicts the page above it.
 */
function galleryAnswers(galleries: Gallery[], contactHours: OpeningHours[]) {
  const defaults = [DEFAULT_GALLERIES.abuDhabi, DEFAULT_GALLERIES.dubai]
  const sameAddresses = galleries.every((g, i) => normal(g.address) === normal(defaults[i].address))
  const allSameHours =
    galleries.every((g, i) => sameHours(g.hours, defaults[i].hours)) && sameHours(contactHours, WEEK_HOURS)
  return {
    where: sameAddresses
      ? 'In Abu Dhabi, at One Reem Island Building on Al Reema Street, Al Reem Island. In Dubai, at SAAS Tower on Burj Khalifa Street, Business Bay.'
      : galleries.map((g) => `In ${g.emirate}, at ${stripMarkers(g.address).trim()}.`).join(' '),
    when: allSameHours
      ? 'Our Abu Dhabi sales gallery is open Monday to Thursday, 9:00 AM to 7:00 PM, and Friday, 10:00 AM to 4:00 PM. Our Dubai sales gallery and our phone line are open Monday to Thursday, 9:00 AM to 6:00 PM, and Friday, 10:00 AM to 4:00 PM.'
      : [
          ...galleries.map((g) => `Our ${g.emirate} sales gallery is open ${spoken(g.hours)}.`),
          `Our phone line is open ${spoken(contactHours)}.`,
        ].join(' '),
  }
}

export interface FaqItem {
  q: string
  a: string
  link?: { label: string; href: string }
}

const contactOf = perSite(({ pages }: SiteData) => {
  const doc = (pages as { contact?: ContactDoc | null }).contact
  const details = doc?.details
  const contact = {
    caption: text(details?.eyebrow, 'Reach out to us'),
    heading: text(details?.title, 'Get in touch.'),
    intro: text(
      details?.description,
      'Please call, email, or complete the contact form below, and a member of our SAAS Properties team will be in touch.',
    ),
    phone: phoneOf(details?.phone, PHONE),
    email: emailOf(details?.email, EMAIL),
    hours: hoursOf(details, WEEK_HOURS),
  }
  const galleries = [
    galleryOf(doc?.galleries?.abuDhabi, DEFAULT_GALLERIES.abuDhabi),
    galleryOf(doc?.galleries?.dubai, DEFAULT_GALLERIES.dubai),
  ]
  const answers = galleryAnswers(galleries, contact.hours)

  /**
   * The FAQ's questions: the live site's, from its Contact Us page in Sanity,
   * then three of our own. Answers keep their line breaks: a blank line starts
   * a paragraph, and lines starting "> " are a list (see the Faq component).
   */
  const faq: FaqItem[] = [
    ...(pages.faq?.items ?? []),
    { q: 'Where are your sales galleries?', a: answers.where },
    { q: 'What are your opening hours?', a: answers.when },
    {
      q: 'Do you offer homes for lease?',
      a: 'Leasing is handled on Fedary.',
      link: { label: 'Visit Fedary', href: LEASING_URL },
    },
  ]

  return { contact, galleries, faq }
})

/** The Get in touch block: phone, email and hours. Live in the Studio's Pages tab. */
export const useContactDetails = () => contactOf(useSiteData()).contact

/** The two sales galleries. Live in the Studio's Pages tab. */
export const useGalleries = () => contactOf(useSiteData()).galleries

export const useFaqItems = () => contactOf(useSiteData()).faq

/**
 * The Contact Us page's own copy: the hero, the section headings and the
 * form's wording. Edited in Sanity in the Contact Page document
 * (schemaTypes/documents/contactPage.ts), live in the Pages tab, with
 * lib/home-copy as the fallback for anything unpublished or left empty. The
 * details and the FAQ come from the live site's page, through the hooks above.
 */
const contactPageOf = perSite(({ pages }: SiteData) => {
  const doc = pages.contactPage
  const copy = CONTACT_COPY
  const label = text(doc?.hero?.label, copy.hero.label)
  const displayLines = (doc?.hero?.displayLines ?? []).filter((line): line is string => filled(line))
  const image = doc?.hero?.image
  /** Each field of a group, or its fallback. */
  const fields = <K extends string>(values: Partial<Record<K, string | null>> | null | undefined, fallback: Record<K, string>) =>
    Object.fromEntries(
      (Object.keys(fallback) as K[]).map((key) => [key, text(values?.[key], fallback[key])]),
    ) as Record<K, string>

  return {
    title: stripMarkers(text(doc?.title, copy.title)),

    hero: {
      variant: 'page',
      breadcrumb: [{ label: 'Home', to: ROUTES.home }, { label: stripMarkers(label) }],
      eyebrow: label,
      place: { name: 'Abu Dhabi', detail: 'Dubai' },
      displayLines: displayLines.length ? displayLines : copy.hero.displayLines,
      name: stripMarkers(label),
      standfirst: false,
      summary: text(doc?.hero?.summary, copy.hero.summary),
      media: {
        kind: 'image',
        src: image?.ref ? imageUrl(image.ref, { width: 2400 }) : asset('contact/hero/hero.webp'),
        alt: text(doc?.hero?.alt, copy.hero.alt),
        position:
          image?.ref && image.hotspot
            ? `${Math.round(image.hotspot.x * 100)}% ${Math.round(image.hotspot.y * 100)}%`
            : undefined,
      },
    } satisfies HeroContent,

    form: fields(doc?.form, copy.form),
    locations: fields(doc?.locations, copy.locations),
    faq: {
      ...fields(
        { caption: doc?.faq?.caption, heading: doc?.faq?.heading, asideHeading: doc?.faq?.asideHeading },
        { caption: copy.faq.caption, heading: copy.faq.heading, asideHeading: copy.faq.asideHeading },
      ),
      // Spaces matter here: the parts run together as one sentence.
      aside: {
        ask: text(doc?.faq?.aside?.ask, copy.faq.aside.ask),
        middle: doc?.faq?.aside?.middle ?? copy.faq.aside.middle,
        details: text(doc?.faq?.aside?.details, copy.faq.aside.details),
        end: doc?.faq?.aside?.end ?? copy.faq.aside.end,
      },
    },
  }
})

/** The Contact Us page's own copy, live in the Studio's Pages tab. */
export const useContactPage = () => contactPageOf(useSiteData())
