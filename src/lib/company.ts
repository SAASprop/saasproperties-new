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

/** A project's cover, from its own folder — see docs/property-photos.md. */
const cover = (emirate: string, slug: string) => asset(`properties/${emirate}/${slug}/cover/cover.webp`)

export interface PropertyItem {
  name: string
  /**
   * `null` where no photography of this building exists yet. It renders as a
   * branded plate (see components/ProjectImage) rather than borrowing another
   * building's photograph — a buyer who recognises the picture as Reem Eleven
   * under the name Reem Nine stops trusting the rest of the page.
   */
  image: {
    src: string
    alt: string
    /**
     * Where the crop centres, as a CSS object-position. Every use of a cover
     * is a tall portrait frame, so a landscape photograph loses its sides —
     * set this when the building is not in the middle of the picture.
     */
    position?: string
  } | null
  /** `null` for a property with no page yet — the card renders unlinked. */
  href: string | null
  /**
   * One sentence for the Our Projects page. Written from what the photographs
   * and the house's own material show — no unit counts, dates or prices that
   * have not been supplied.
   *
   * TODO(copy): every summary needs signing off by marketing.
   */
  summary: string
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
    /*
     * The Seamont film, cut for a background loop. From the 90s master
     * (kept in originals/home/hero/, which git ignores):
     *
     * - trimmed to 3.5s–75.5s, dropping the opening and closing "Seamont"
     *   title cards and the Royal Development Holding end card — a second
     *   wordmark under the page's own "SAAS Properties" title reads as a
     *   mistake;
     * - cropped out of its 2.35:1 letterbox: the black bars are baked into the
     *   1920×1080 frame, and would show as bands across a full-bleed hero;
     * - audio removed, since the hero is always muted.
     *
     * 1600×680 for desktop (9.3 MB), a centre-cropped 960×720 for phones
     * (4.5 MB). The poster is the first frame of the cut, so nothing jumps when
     * playback starts.
     */
    media: {
      kind: 'video',
      mp4: asset('home/hero/hero-1600.mp4'),
      mp4Mobile: asset('home/hero/hero-960.mp4'),
      poster: asset('home/hero/hero-poster.webp'),
      alt: 'Aerial footage of the Abu Dhabi coast, yachts on open water, and the Seamont residences on Reem Island.',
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
    /**
     * Read as a row beneath the copy. `count` and `from` drive the count-up —
     * a year counts from a nearby year rather than from zero — and `suffix` is
     * set after the number. `value` is what is read when nothing animates.
     */
    figures: [
      { value: '2011', count: 2011, from: 1996, suffix: '', label: 'Founded', detail: 'Building on Reem Island' },
      { value: '10', count: 10, from: 0, suffix: '', label: 'Projects', detail: 'Across Abu Dhabi and Dubai' },
      { value: '900+', count: 900, from: 0, suffix: '+', label: 'Residences', detail: 'Delivered furnished' },
      { value: '2', count: 2, from: 0, suffix: '', label: 'Emirates', detail: 'One standard in both' },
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
    /* "Our Projects" to match the nav item that opens this section. */
    caption: 'Our Projects',
    heading: 'The portfolio',
    intro: 'Ten addresses across two emirates.',
    /*
     * Order within each emirate is as supplied. Only Reem Eleven has a page, so
     * it is the only entry with an href; the rest render unlinked by design.
     *
     * TODO(copy): "St. Regis Residences" and "SAAS Heights" were given as "st
     * regis residence" and "SAAS Height" — spelled here as the names are usually
     * written. Confirm both against the marketing names.
     *
     * Covers live in public/properties/<emirate>/<slug>/cover/, converted to
     * WebP at 1400px on the long edge; the full-size originals are kept in
     * originals/, which git ignores. Seamont's is still the home hero's plate.
     *
     * TODO(asset): St. Regis Residences' cover is 936×554 — enough for the menu,
     * a little soft on the portfolio plate on a retina screen. Replace with a
     * larger file when one is available.
     */
    groups: [
      {
        place: 'Abu Dhabi',
        items: [
          {
            name: 'Seamont',
            summary: 'Autograph Collection residences on Reem Island — curved, planted terraces stepping down to the water.',
            image: {
              src: asset('Seamont.webp'),
              alt: 'Seamont, its curved balconies stepping up above a still pool.',
            },
            href: null,
          },
          {
            name: 'St. Regis Residences',
            summary: 'Branded residences in a slender tower of planted balconies, rising over the Abu Dhabi skyline.',
            image: {
              src: cover('abu-dhabi', 'st-regis-residences'),
              alt: 'A slender tower of curved, planted balconies rising above the Abu Dhabi skyline, the channel and the sea beyond.',
            },
            href: null,
          },
          {
            name: 'SAAS Heights',
            summary: 'Sweeping, glass-edged balconies with open views across the mangroves to the sea.',
            image: {
              src: cover('abu-dhabi', 'saas-heights'),
              alt: 'Curved glass balconies and a furnished terrace, looking out over mangroves, a winding channel and the sea.',
              // The building fills the right-hand half; a centred crop would be
              // mostly sky and water.
              position: '85% 50%',
            },
            href: null,
          },
          {
            name: PROPERTY.name,
            summary: 'Furnished studios to three-bedroom homes at the heart of Reem Island, with resort-style amenities.',
            image: {
              src: cover('abu-dhabi', 'reem-eleven'),
              alt: 'Reem Eleven, a slim tower of patterned balconies above a landscaped podium lined with palms.',
            },
            href: ROUTES.reemEleven,
          },
          {
            name: 'Reem Eight',
            summary: 'A white tower of deep, shaded balconies, set behind a palm-lined beach.',
            image: {
              src: cover('abu-dhabi', 'reem-eight'),
              alt: 'Reem Eight, a white tower of deep balconies rising behind a palm-lined beach at sunset.',
            },
            href: null,
          },
          {
            name: 'Reem Nine',
            summary: "Twin glass towers joined around a landscaped podium above the island's promenade.",
            image: {
              src: cover('abu-dhabi', 'reem-nine'),
              alt: "Reem Nine's twin glass towers joined by a central block, above a landscaped promenade.",
            },
            href: null,
          },
          {
            name: 'Reem Five',
            summary: 'Stepped balconies in stone and glass facing the beach, at their best when the tower lights up at dusk.',
            image: {
              src: cover('abu-dhabi', 'reem-five'),
              alt: 'Reem Five at dusk, its stepped balconies lit and the SAAS name glowing at the crown, seen from the beach.',
            },
            href: null,
          },
          {
            name: 'One Reem Island',
            summary: 'Two residential buildings framing a landscaped entrance court, home to the SAAS sales gallery.',
            image: {
              src: cover('abu-dhabi', 'one-reem-island'),
              alt: 'One Reem Island, two white residential buildings either side of a central entrance, seen from the street.',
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
            summary: 'Two sculpted towers wrapped in flowing ribbon balconies, rising above a landscaped park.',
            image: {
              src: cover('dubai', 'saas-hills'),
              alt: 'SAAS Hills, two curving white towers wrapped in ribbon balconies, rising above a park.',
            },
            href: null,
          },
          {
            name: 'SAAS Tower',
            summary: 'A tower on the Dubai skyline, its name lit at the crown after dark.',
            image: {
              src: cover('dubai', 'saas-tower'),
              alt: 'SAAS Tower lit at dusk, its name glowing at the crown against the Dubai skyline.',
            },
            href: null,
          },
        ],
      },
    ] satisfies PropertyGroup[],
  },

} as const
