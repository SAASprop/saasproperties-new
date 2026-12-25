import type { HeroContent } from '../components/scroll-story/ScrollStoryV3'
import { imageUrl } from './cms/sanity'
import { companyOf } from './company'
import { PROJECTS_COPY } from './home-copy'
import { ROUTES } from './routes'
import { perSite, useSiteData } from './site-data'
import { splitMarkers, stripMarkers } from './stega'

const asset = (file: string) => `${import.meta.env.BASE_URL}${file}`

const text = (value: string | null | undefined, fallback: string) =>
  value && stripMarkers(value).trim() ? value : fallback

/**
 * The Our Projects page's copy, edited in Sanity in the Projects Page document
 * (schemaTypes/documents/projectsPage.ts), with lib/home-copy as the fallback.
 * The projects themselves (names, covers, summaries) are the home page's
 * portfolio, so the page, the nav panel and the home portfolio can never list
 * different buildings.
 */
export const projectsPageOf = perSite((site) => {
  const doc = site.pages.projects
  const copy = PROJECTS_COPY
  const count = companyOf(site).properties.groups.reduce((n, g) => n + g.items.length, 0)
  const label = text(doc?.hero?.label, copy.hero.label)
  const displayLines = (doc?.hero?.displayLines ?? []).filter((line) => line && stripMarkers(line).trim())
  // "{count}" is the number of projects; the markers stay on the end.
  const summary = splitMarkers(text(doc?.hero?.summary, copy.hero.summary))
  const image = doc?.hero?.image
  const index = doc?.index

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
      summary: summary.text.replaceAll('{count}', String(count)) + summary.markers,
      media: {
        kind: 'image',
        src: image?.ref ? imageUrl(image.ref, { width: 2400 }) : asset('projects/hero/hero.webp'),
        alt: text(doc?.hero?.alt, copy.hero.alt),
        position: image?.ref && image.hotspot
          ? `${Math.round(image.hotspot.x * 100)}% ${Math.round(image.hotspot.y * 100)}%`
          : undefined,
      },
    } satisfies HeroContent,

    index: {
      caption: text(index?.caption, copy.index.caption),
      heading: text(index?.heading, copy.index.heading),
      /** Filter labels. "All" first; the rest follow the emirate groups. */
      all: text(index?.all, copy.index.all),
      filterLabel: stripMarkers(text(index?.filterLabel, copy.index.filterLabel)),
      viewProject: text(index?.viewProject, copy.index.viewProject),
      enquire: text(index?.enquire, copy.index.enquire),
    },
  }
})

/** The Our Projects page's content, live in the Studio's Pages tab. */
export const useProjectsPage = () => projectsPageOf(useSiteData())
