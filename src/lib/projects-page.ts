import type { HeroContent } from '../components/scroll-story/ScrollStoryV3'
import { COMPANY } from './company'
import { ROUTES } from './routes'

const asset = (file: string) => `${import.meta.env.BASE_URL}${file}`

const count = COMPANY.properties.groups.reduce((n, g) => n + g.items.length, 0)

/**
 * The Our Projects page's copy. The projects themselves — names, covers,
 * summaries — come from COMPANY.properties, so the page, the nav panel and the
 * home portfolio can never list different buildings.
 *
 * TODO(copy): drafted, not supplied.
 */
export const PROJECTS_PAGE = {
  title: 'Our Projects — SAAS Properties',

  hero: {
    variant: 'page',
    breadcrumb: [{ label: 'Home', to: ROUTES.home }, { label: 'Our Projects' }],
    eyebrow: 'Our Projects',
    place: { name: 'Abu Dhabi', detail: 'Dubai' },
    displayLines: ['Our', 'Projects'],
    name: 'Our Projects',
    standfirst: false,
    summary: `${count} addresses across two emirates — each one designed, built and delivered to a single standard.`,
    media: {
      kind: 'image',
      src: asset('projects/hero/hero.webp'),
      alt: 'SAAS Tower at dusk, its name lit at the crown against the Dubai skyline.',
    },
  } satisfies HeroContent,

  index: {
    caption: 'The collection',
    heading: 'Every address we build',
    /** Filter labels. "All" first; the rest follow the emirate groups. */
    all: 'All',
    filterLabel: 'Filter projects by emirate',
    viewProject: 'View project',
    enquire: 'Enquire',
  },
} as const
