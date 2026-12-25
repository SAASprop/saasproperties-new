/**
 * The company pages from the live site's Sanity: About Us, the Privacy Policy
 * and the Terms and Conditions. Fetched at build time into
 * src/content/site/pages.json by scripts/sanity-site.mjs; live in the Studio's
 * Pages tab (lib/site-data).
 */
import { perSite, useSiteData, type SitePages } from './site-data'
import type { RichBlock } from '../components/rich-text/blocks'
import type { HeroContent } from '../components/scroll-story/ScrollStoryV3'
import { imageUrl, type SanityImage } from './cms/sanity'
import { ROUTES } from './routes'

/** Alt text that is a filename ("gallery-img-1", "about-us") says nothing; use the fallback. */
export const altOr = (alt: string | null | undefined, fallback: string) =>
  alt && !/^[\w-]+$/.test(alt.trim()) ? alt : fallback

const heroOf = (pages: SitePages, path: string): SanityImage | null => {
  const page = (pages.seo as Record<string, { hero: SanityImage | null }>)[path]
  return page?.hero ?? null
}

/** The shared inner-page hero, for a page whose photograph comes from Sanity. */
export function pageHero(pages: SitePages, {
  path,
  label,
  displayLines,
  summary,
  alt,
}: {
  path: string
  label: string
  displayLines: string[]
  summary: string
  alt: string
}): HeroContent {
  const image = heroOf(pages, path)
  return {
    variant: 'page',
    breadcrumb: [{ label: 'Home', to: ROUTES.home }, { label }],
    eyebrow: label,
    place: { name: 'Abu Dhabi', detail: 'Dubai' },
    displayLines,
    name: label,
    standfirst: false,
    summary,
    media: {
      kind: 'image',
      src: image ? imageUrl(image.ref, { width: 2400 }) : `${import.meta.env.BASE_URL}projects/hero/hero.webp`,
      alt: altOr(image?.alt, alt),
    },
  }
}

const textOf = (block: RichBlock | undefined) =>
  block && block._type === 'block' ? block.children.map((c) => c.text).join('') : ''

/**
 * The About Us copy, split the way the page sets it: the opening paragraphs as
 * the overview, then each headed part (Our Mission, Our Vision) as a pillar.
 */
function splitAbout(body: RichBlock[]) {
  const intro: string[] = []
  const pillars: { title: string; body: string[] }[] = []
  for (const block of body) {
    if (block._type !== 'block') continue
    if (block.style.startsWith('h')) pillars.push({ title: textOf(block), body: [] })
    else if (pillars.length) pillars[pillars.length - 1].body.push(textOf(block))
    else intro.push(textOf(block))
  }
  return { intro, pillars }
}

export const aboutPageOf = perSite(({ pages }) => {
  const about = pages.about
  const { intro, pillars } = splitAbout((about?.body ?? []) as RichBlock[])
  return {
    title: 'About Us — SAAS Properties',
    hero: pageHero(pages, {
      path: '/about-us',
      label: 'About Us',
      displayLines: ['About', 'Us'],
      summary: 'A boutique developer of homes on Reem Island, Al Maryah Island and in Dubai, built to one standard of design and finish.',
      alt: 'A SAAS Properties residence on Reem Island.',
    }),
    overview: {
      eyebrow: about?.eyebrow ?? 'Overview',
      heading: about?.heading ?? 'About SAAS',
      intro,
      image: about?.image
        ? { src: imageUrl(about.image.ref, { width: 1400 }), alt: altOr(about.image.alt, 'A SAAS Properties interior.') }
        : null,
    },
    pillars,
    gallery: {
      title: about?.gallery.title ?? 'Dedicated To The Exceptional',
      images: (about?.gallery.images ?? []).map((image) => ({
        title: image.title,
        src: imageUrl(image.ref, { width: 1600 }),
        alt: altOr(image.alt, image.title),
      })),
    },
  }
})

/** About Us, live in the Studio's Pages tab. */
export const useAboutPage = () => aboutPageOf(useSiteData())

export type LegalPage = 'privacy' | 'terms'

/** The two legal pages, as published. */
export const legalPagesOf = perSite(({ pages }) => ({
  privacy: {
    path: ROUTES.privacy,
    title: 'Privacy Policy — SAAS Properties',
    hero: pageHero(pages, {
      path: '/privacy-policy',
      label: 'Privacy Policy',
      displayLines: ['Privacy', 'Policy'],
      summary: 'How SAAS Properties collects, uses and protects the information you share with us.',
      alt: 'A SAAS Properties building.',
    }),
    heading: pages.privacy?.heading ?? 'Privacy Policy',
    body: (pages.privacy?.body ?? []) as RichBlock[],
  },
  terms: {
    path: ROUTES.terms,
    title: 'Terms and Conditions — SAAS Properties',
    hero: pageHero(pages, {
      path: '/terms-and-conditions',
      label: 'Terms and Conditions',
      displayLines: ['Terms &', 'Conditions'],
      summary: 'The terms that apply when you use the SAAS Properties website.',
      alt: 'A SAAS Properties building.',
    }),
    heading: pages.terms?.heading ?? 'Terms and Conditions',
    body: (pages.terms?.body ?? []) as RichBlock[],
  },
}))

/** A legal page, live in the Studio's Pages tab. */
export const useLegalPage = (which: LegalPage) => legalPagesOf(useSiteData())[which]
