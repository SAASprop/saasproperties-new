/**
 * The site-wide content from Sanity (settings, the company pages, Media), as
 * one value the pages read through `useSiteData()`.
 *
 * Everywhere it is the snapshot the build saved in src/content/site/. In the
 * Studio's Pages tab, src/preview puts the editor's drafts in its place, so
 * Home, Our Projects, the footer, About, Privacy, Terms, the FAQ, Media and
 * every blog post follow an edit as it is typed. Values made from it are made with `perSite`, once
 * per version of the content, so a page gets the same object back until the
 * content itself changes.
 */
import { createContext, useContext } from 'react'
import SETTINGS from '../content/site/settings.json'
import PAGES from '../content/site/pages.json'
import MEDIA from '../content/site/media.json'
import type { RichBlock } from '../components/rich-text/blocks'

/** The new site's Site Settings document (schemaTypes/documents/newSiteSettings.ts). */
export interface SiteContactDoc {
  phoneDisplay?: string | null
  phoneNumber?: string | null
  whatsappNumber?: string | null
}

export type SiteSettings = Omit<typeof SETTINGS, 'siteContact'> & { siteContact: SiteContactDoc | null }
/** An image drawn in a cropped frame: its asset and where to centre it. */
export type FramedImage = { ref: string | null; hotspot: { x: number; y: number } | null } | null

/**
 * The new site's Home Page document (schemaTypes/documents/homePage.ts), as
 * the site query returns it. Any part may be missing: lib/company falls back
 * to lib/home-copy for each.
 */
export interface HomeDoc {
  hero?: {
    eyebrow?: string | null
    displayLines?: string[] | null
    placeName?: string | null
    placeDetail?: string | null
    summary?: string | null
    scrollHint?: string | null
    alt?: string | null
    video?: string | null
    videoMobile?: string | null
    poster?: string | null
  } | null
  introduction?: {
    caption?: string | null
    heading?: { text?: string | null; italic?: boolean | null }[] | null
    body?: string[] | null
    figures?: { value?: string | null; label?: string | null; detail?: string | null }[] | null
  } | null
  portfolio?: {
    caption?: string | null
    heading?: string | null
    intro?: string | null
    groups?: {
      _key: string
      place?: string | null
      items?: {
        _key: string
        name?: string | null
        summary?: string | null
        alt?: string | null
        property?: { title?: string | null; path?: string | null; externalUrl?: string | null } | null
        image?: FramedImage
      }[] | null
    }[] | null
  } | null
}

/** The new site's Projects Page document (schemaTypes/documents/projectsPage.ts). */
export interface ProjectsDoc {
  title?: string | null
  hero?: {
    label?: string | null
    displayLines?: string[] | null
    summary?: string | null
    alt?: string | null
    image?: FramedImage
  } | null
  index?: Partial<Record<'caption' | 'heading' | 'all' | 'filterLabel' | 'viewProject' | 'enquire', string | null>> | null
}

/** The new site's Contact Page document (schemaTypes/documents/contactPage.ts). */
export interface ContactPageDoc {
  title?: string | null
  hero?: {
    label?: string | null
    displayLines?: string[] | null
    summary?: string | null
    alt?: string | null
    image?: FramedImage
  } | null
  form?: Partial<
    Record<
      'eyebrow' | 'heading' | 'note' | 'submitLabel' | 'privacyNote' | 'successMessage' | 'handoffMessage' | 'errorMessage',
      string | null
    >
  > | null
  locations?: Partial<Record<'caption' | 'heading' | 'intro', string | null>> | null
  faq?: {
    caption?: string | null
    heading?: string | null
    asideHeading?: string | null
    aside?: Partial<Record<'ask' | 'middle' | 'details' | 'end', string | null>> | null
  } | null
}

export type SitePages = Omit<typeof PAGES, 'home' | 'projects' | 'contactPage'> & {
  home: HomeDoc | null
  projects: ProjectsDoc | null
  contactPage: ContactPageDoc | null
}
export type SiteMedia = typeof MEDIA
export type BlogCard = SiteMedia['blogs'][number]
export type BlogPost = BlogCard & { body: RichBlock[]; schemaMarkup?: string | null }

export interface SiteData {
  settings: SiteSettings
  pages: SitePages
  media: SiteMedia
  /**
   * Every blog post with its body, by slug: in the Pages tab only. Outside it
   * a post's body is its own file, fetched when the post is opened.
   */
  posts: Record<string, BlogPost> | null
}

export const SAVED_SITE: SiteData = {
  settings: SETTINGS as SiteSettings,
  pages: PAGES as SitePages,
  media: MEDIA,
  posts: null,
}

export const SiteDataContext = createContext<SiteData>(SAVED_SITE)

export function useSiteData(): SiteData {
  return useContext(SiteDataContext)
}

/** `build`, run once per version of the content and remembered. */
export function perSite<T>(build: (site: SiteData) => T): (site: SiteData) => T {
  const made = new WeakMap<SiteData, T>()
  return (site) => {
    if (!made.has(site)) made.set(site, build(site))
    return made.get(site) as T
  }
}
