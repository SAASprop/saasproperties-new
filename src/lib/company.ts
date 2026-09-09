import { PROPERTY } from './property'
import { ROUTES } from './routes'

/**
 * The home page's copy and its portfolio.
 *
 * Separate from `property.ts` because the two answer different questions: that
 * file describes one building, this one describes the house that builds them. A
 * second development is an entry in `developments` below plus a page component —
 * nothing here is Reem Eleven-specific.
 *
 * TODO(copy): every string in this file is drafted, not supplied. The voice
 * follows the existing page but the claims — the fifteen years, the residence
 * count, the tower descriptions — need signing off before launch.
 */

const asset = (file: string) => `${import.meta.env.BASE_URL}${file}`

export interface Development {
  name: string
  place: string
  /** Shown on the card as a status pill. */
  status: string
  blurb: string
  image: { src: string; alt: string }
  /** `null` for a development with no page yet — the card renders unlinked. */
  href: string | null
}

export const COMPANY = {
  /**
   * The hero, in the shape the Reem Eleven hero component takes.
   *
   * Same component, same layout, same scrim, same animation — see `HeroContent`
   * in scroll-story/ScrollStoryV3. Only the content differs: the house's name in
   * place of the building's, and Seamont as the plate.
   */
  hero: {
    eyebrow: 'Luxury Developer',
    place: { name: 'Reem Island', detail: 'Abu Dhabi, UAE' },
    /** Stacked, exactly as REEM / ELEVEN is on the property page. */
    displayLines: ['SAAS', 'Properties'],
    name: 'SAAS Properties',
    summary:
      'A developer of one island and one standard — fifteen years of residences on Reem, every one delivered finished.',
    scrollHint: 'Scroll to explore',
    media: {
      kind: 'image',
      src: asset('Seamont.webp'),
      alt: 'A SAAS Properties tower on Reem Island, seen across the water.',
    },
  },

  introduction: {
    caption: 'The house',
    // Typed so every clause carries the flag: without it TypeScript narrows the
    // array to a union and `part.italic` is absent on the first member.
    heading: [
      { text: 'We build on one island,', italic: false },
      { text: 'and we build to keep', italic: true },
    ] as { text: string; italic: boolean }[],
    body: [
      'SAAS Properties has developed on Reem Island since 2011. Everything we own is within a few minutes of everything else we own, which is a deliberate constraint: it means we answer for a neighbourhood rather than for a series of unrelated sites.',
      'Four towers are handed over and occupied. The fifth is selling. Each was delivered furnished and complete, because a residence that needs finishing is not finished.',
    ],
    /** Read as a row beneath the copy. */
    figures: [
      { value: '2011', label: 'Founded' },
      { value: '4', label: 'Towers delivered' },
      { value: '900+', label: 'Residences' },
      { value: '1', label: 'Island' },
    ],
  },

  developments: {
    caption: 'Developments',
    heading: 'The portfolio',
    intro: 'Five towers on Reem Island. One is selling; the rest are homes already.',
    items: [
      {
        name: PROPERTY.name,
        place: `${PROPERTY.place.name} · ${PROPERTY.place.detail}`,
        status: PROPERTY.status,
        blurb:
          'Furnished studios through three-bedroom homes, with resort-style amenities and lavish living spaces.',
        image: {
          src: asset('gallery/exterior/reem-eleven-3.webp'),
          alt: "Reem Eleven's facade at dusk, lit balconies stepping up against the city.",
        },
        href: ROUTES.reemEleven,
      },
      {
        name: 'Reem Nine',
        place: 'Reem Island · Abu Dhabi, UAE',
        status: 'Handed over',
        blurb: 'Two hundred and twelve residences around a planted podium. Occupied since 2023.',
        image: {
          src: asset('gallery/exterior/reem-eleven-2.webp'),
          alt: 'A pool terrace with loungers along one edge and the city skyline behind.',
        },
        href: null,
      },
      {
        name: 'Reem Five',
        place: 'Reem Island · Abu Dhabi, UAE',
        status: 'Handed over',
        blurb:
          'The first of the taller towers, and the one that set the specification for the rest.',
        image: {
          src: asset('gallery/exterior/reem-eleven-1.webp'),
          alt: 'An infinity pool on a podium deck, a mature olive at its centre and open sea beyond.',
        },
        href: null,
      },
    ] satisfies Development[],
  },

  vision: {
    caption: 'Philosophy',
    heading: 'What we will not compromise',
    /**
     * Three tenets, each with a photograph, alternating sides on desktop — the
     * Legacy timeline's arrangement without the rule, so the page reads as one
     * document rather than a stack of unrelated ideas.
     */
    tenets: [
      {
        title: 'Delivered finished',
        body: 'Every residence is handed over furnished, fitted and ready. Not a shell with a brochure of options — a home you can sleep in the night you collect the keys.',
        image: {
          src: asset('gallery/interior/reem-eleven-int-1.webp'),
          alt: 'An open living and dining room with herringbone floors and full-height glazing to the water.',
        },
      },
      {
        title: 'Amenities that get used',
        body: 'A gym with daylight. A pool long enough to swim in. A cinema, not a room with a screen. We build the parts of a day that happen outside the apartment.',
        image: {
          src: asset('gallery/exterior/reem-eleven-4.webp'),
          alt: 'A shaded terrace bar beside the pool, loungers along the water and the sea beyond.',
        },
      },
      {
        title: 'Built for the twentieth year',
        body: 'Stone, timber and metal, specified for how they will look after two decades of sun and salt — because we are still the developer next door when they do.',
        image: {
          src: asset('gallery/interior/reem-eleven-int-4.webp'),
          alt: 'A marble bathroom with a freestanding stone tub and twin lit mirrors.',
        },
      },
    ],
  },
} as const
