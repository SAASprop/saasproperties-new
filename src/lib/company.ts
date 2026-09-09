import { PROPERTY } from './property'
import { ROUTES } from './routes'

/**
 * The home page's copy and its portfolio.
 *
 * Separate from `property.ts` because the two answer different questions: that
 * file describes one building, this one describes the house that builds them. A
 * further property is an entry in `properties.groups` below plus a page
 * component — nothing here is Reem Eleven-specific.
 *
 * TODO(copy): every string in this file is drafted, not supplied. The voice
 * follows the existing page but the claims — the fifteen years, the residence
 * count, the tower descriptions — need signing off before launch.
 */

const asset = (file: string) => `${import.meta.env.BASE_URL}${file}`

export interface PropertyItem {
  name: string
  image: { src: string; alt: string }
  /** `null` for a property with no page yet — the card renders unlinked. */
  href: string | null
}

/** One emirate's worth of properties. */
export interface PropertyGroup {
  place: string
  items: PropertyItem[]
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
    /* Both emirates, now that the portfolio runs to Dubai. Naming only Reem
       Island read as the company's single address. */
    place: { name: 'Abu Dhabi', detail: 'Dubai, UAE' },
    /** Stacked, exactly as REEM / ELEVEN is on the property page. */
    displayLines: ['SAAS', 'Properties'],
    name: 'SAAS Properties',
    /* No standfirst here: the property page sets its name under a two-line
       title, where it reads as a subtitle. Under SAAS / PROPERTIES the same
       line is the title printed twice. */
    standfirst: false,
    summary:
      'A developer of one standard — fifteen years of residences across Abu Dhabi and Dubai, every one delivered finished.',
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
      { text: 'We build in two emirates,', italic: false },
      { text: 'and we build to keep', italic: true },
    ] as { text: string; italic: boolean }[],
    body: [
      'SAAS Properties has developed on Reem Island since 2011, and everything we hold in Abu Dhabi is within a few minutes of everything else we hold there. That was a deliberate constraint: it means we answer for a neighbourhood rather than for a series of unrelated sites.',
      'Dubai is the same standard on a second address. Every residence is delivered furnished and complete, because one that needs finishing is not finished.',
    ],
    /** Read as a row beneath the copy. */
    figures: [
      { value: '2011', label: 'Founded' },
      { value: '5', label: 'Addresses' },
      { value: '900+', label: 'Residences' },
      { value: '2', label: 'Emirates' },
    ],
  },

  /**
   * The portfolio, grouped by emirate.
   *
   * A property is a name and a photograph. There is deliberately no status and
   * no blurb: the section says what the house has built, and labelling three of
   * five "handed over" reads as a disclaimer rather than as a portfolio.
   *
   * The groups drive both the popover and the section, so adding an emirate is
   * an entry here and nothing else.
   */
  properties: {
    caption: 'Properties',
    heading: 'The portfolio',
    intro: 'Five addresses across two emirates.',
    groups: [
      {
        place: 'Abu Dhabi',
        items: [
          {
            name: PROPERTY.name,
            image: {
              src: asset('gallery/exterior/reem-eleven-3.webp'),
              alt: "Reem Eleven's facade at dusk, lit balconies stepping up against the city.",
            },
            href: ROUTES.reemEleven,
          },
          {
            name: 'Reem Nine',
            image: {
              src: asset('gallery/exterior/reem-eleven-2.webp'),
              alt: 'A pool terrace with loungers along one edge and the city skyline behind.',
            },
            href: null,
          },
          {
            name: 'Reem Five',
            image: {
              src: asset('gallery/exterior/reem-eleven-1.webp'),
              alt: 'An infinity pool on a podium deck, a mature olive at its centre and open sea beyond.',
            },
            href: null,
          },
        ],
      },
      {
        place: 'Dubai',
        items: [
          {
            name: 'SAAS Hills',
            image: {
              src: asset('saas-hills.webp'),
              alt: 'SAAS Hills, twin towers rising above the Dubai skyline.',
            },
            href: null,
          },
          {
            name: 'SAAS Tower',
            image: {
              src: asset('saas-tower.webp'),
              alt: 'SAAS Tower seen against the sky.',
            },
            href: null,
          },
        ],
      },
    ] satisfies PropertyGroup[],
  },

} as const
