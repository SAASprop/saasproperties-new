/**
 * The home, Our Projects and Contact Us pages' own copy, as it stands before
 * anyone edits it in Sanity.
 *
 * One source for two readers: the Studio prefills the Home Page, Projects Page
 * and Contact Page documents with it (schemaTypes/documents/homePage.ts,
 * projectsPage.ts, contactPage.ts), and the site falls back to it, field by
 * field, wherever those documents are unpublished or a field is left empty
 * (lib/company.ts, lib/projects-page.ts, lib/contact-page.ts).
 * Plain data, no imports, so the Sanity CLI can load it too.
 *
 * TODO(copy): every string here is drafted, not supplied. The voice follows
 * the existing page but the claims (the fifteen years, the residence count,
 * the tower descriptions) need signing off before launch.
 */

export interface PortfolioItemCopy {
  /** Stable across renames: picks the built-in cover photograph. */
  key: string
  name: string
  /** The `properties` document the item links to (its page, or its own website). */
  propertyId: string
  summary: string
  alt: string
}

export const HOME_COPY = {
  hero: {
    eyebrow: 'Luxury Developer',
    placeName: 'Abu Dhabi',
    placeDetail: 'Dubai, UAE',
    displayLines: ['SAAS', 'Properties'],
    summary:
      'A developer of one standard — fifteen years of residences across Abu Dhabi and Dubai, every one delivered finished.',
    scrollHint: 'Scroll to explore',
    alt: 'Aerial footage of the Abu Dhabi coast, yachts on open water, and the Seamont residences on Reem Island.',
  },

  introduction: {
    caption: 'The house',
    heading: [
      { text: 'We build in two emirates,', italic: false },
      { text: 'and we build to keep', italic: true },
    ],
    body: [
      'SAAS Properties has developed on Reem Island since 2011, and everything we hold in Abu Dhabi is within a few minutes of everything else we hold there. That was a deliberate constraint: it means we answer for a neighbourhood rather than for a series of unrelated sites.',
      'Dubai is the same standard on a second address. Every residence is delivered furnished and complete, because one that needs finishing is not finished.',
    ],
    figures: [
      { value: '2011', label: 'Founded', detail: 'Building on Reem Island' },
      { value: '11', label: 'Projects', detail: 'Across Abu Dhabi and Dubai' },
      { value: '900+', label: 'Residences', detail: 'Delivered furnished' },
      { value: '2', label: 'Emirates', detail: 'One standard in both' },
    ],
  },

  portfolio: {
    caption: 'Our Projects',
    heading: 'The portfolio',
    intro: 'Eleven addresses across two emirates.',
    // In the live site's menu order.
    groups: [
      {
        key: 'abu-dhabi',
        place: 'Abu Dhabi',
        items: [
          {
            key: 'ritz-carlton-residences',
            name: 'Ritz-Carlton Residences',
            propertyId: '238058ae-40c2-47ce-9ba7-4b2bf0c99fd2',
            summary: 'Branded residences in a tall tower of deep, terraced balconies, rising over Al Maryah Island.',
            alt: 'Ritz-Carlton Residences, a tall tower of deep terraced balconies above a landscaped podium.',
          },
          {
            key: 'seamont',
            name: 'Seamont',
            propertyId: 'a7039fe5-a74c-43da-b8ba-a8108c7a9ae7',
            summary: 'Autograph Collection residences on Reem Island — curved, planted terraces stepping down to the water.',
            alt: 'Seamont, its curved balconies stepping up above a still pool.',
          },
          {
            key: 'st-regis-residences',
            name: 'St. Regis Residences',
            propertyId: '45f58db3-ac09-4731-b2b3-7e57a8a2c736',
            summary: 'Branded residences in a slender tower of planted balconies, rising over the Abu Dhabi skyline.',
            alt: 'A slender tower of curved, planted balconies rising above the Abu Dhabi skyline, the channel and the sea beyond.',
          },
          {
            key: 'saas-heights',
            name: 'SAAS Heights',
            propertyId: '5bf00333-877d-4306-bbcb-c6fda9780aae',
            summary: 'Sweeping, glass-edged balconies with open views across the mangroves to the sea.',
            alt: 'Curved glass balconies and a furnished terrace, looking out over mangroves, a winding channel and the sea.',
          },
          {
            key: 'reem-eleven',
            name: 'Reem Eleven',
            propertyId: '766f9c56-1b83-447f-9ee6-4c4400570a0d',
            summary: 'Furnished studios to three-bedroom homes at the heart of Reem Island, with resort-style amenities.',
            alt: 'Reem Eleven, a slim tower of patterned balconies above a landscaped podium lined with palms.',
          },
          {
            key: 'reem-eight',
            name: 'Reem Eight',
            propertyId: 'b5ce252a-4c06-4698-9700-9a361fb7fe89',
            summary: 'A white tower of deep, shaded balconies, set behind a palm-lined beach.',
            alt: 'Reem Eight, a white tower of deep balconies rising behind a palm-lined beach at sunset.',
          },
          {
            key: 'reem-nine',
            name: 'Reem Nine',
            propertyId: '3a081121-92d1-4799-b67e-614a22a68156',
            summary: "Twin glass towers joined around a landscaped podium above the island's promenade.",
            alt: "Reem Nine's twin glass towers joined by a central block, above a landscaped promenade.",
          },
          {
            key: 'reem-five',
            name: 'Reem Five',
            propertyId: '82dda238-f858-4745-9a97-37735e37abcb',
            summary: 'Stepped balconies in stone and glass facing the beach, at their best when the tower lights up at dusk.',
            alt: 'Reem Five at dusk, its stepped balconies lit and the SAAS name glowing at the crown, seen from the beach.',
          },
          {
            key: 'one-reem-island',
            name: 'One Reem Island',
            propertyId: '744384d4-d0c0-4002-8599-e1a2229a2db2',
            summary: 'Two residential buildings framing a landscaped entrance court, home to the SAAS sales gallery.',
            alt: 'One Reem Island, two white residential buildings either side of a central entrance, seen from the street.',
          },
        ] as PortfolioItemCopy[],
      },
      {
        key: 'dubai',
        place: 'Dubai',
        items: [
          {
            key: 'saas-hills',
            name: 'SAAS Hills',
            propertyId: '74f58d67-221d-4287-a1ad-9ea73490a144',
            summary: 'Two sculpted towers wrapped in flowing ribbon balconies, rising above a landscaped park.',
            alt: 'SAAS Hills, two curving white towers wrapped in ribbon balconies, rising above a park.',
          },
          {
            key: 'saas-tower',
            name: 'SAAS Tower',
            propertyId: 'd2ff4936-9bcb-4cc1-a2a4-3e9445ca603f',
            summary: 'A tower on the Dubai skyline, its name lit at the crown after dark.',
            alt: 'SAAS Tower lit at dusk, its name glowing at the crown against the Dubai skyline.',
          },
        ] as PortfolioItemCopy[],
      },
    ],
  },
}

export const PROJECTS_COPY = {
  title: 'Our Projects — SAAS Properties',
  hero: {
    label: 'Our Projects',
    displayLines: ['Our', 'Projects'],
    /** `{count}` is replaced with the number of projects in the portfolio. */
    summary: '{count} addresses across two emirates — each one designed, built and delivered to a single standard.',
    alt: 'SAAS Tower at dusk, its name lit at the crown against the Dubai skyline.',
  },
  index: {
    caption: 'The collection',
    heading: 'Every address we build',
    all: 'All',
    filterLabel: 'Filter projects by emirate',
    viewProject: 'View project',
    enquire: 'Enquire',
  },
}

/**
 * The Contact Us page's own copy. Its details (phone, email, hours, galleries)
 * and its FAQ are not here: they are the live site's Contact Us page in Sanity
 * (see lib/contact-page).
 */
export const CONTACT_COPY = {
  title: 'Contact Us — SAAS Properties',
  hero: {
    label: 'Contact Us',
    displayLines: ['Contact', 'Us'],
    summary: 'Visit a sales gallery in Abu Dhabi or Dubai, or reach our team by phone, email or the form below.',
    alt: 'One Reem Island, home of the SAAS Abu Dhabi sales gallery, seen from Al Reema Street.',
  },
  form: {
    eyebrow: 'Contact form',
    heading: 'Send us a message',
    note: 'Fields marked * are required.',
    submitLabel: 'Submit',
    privacyNote:
      'By sending this request you agree to our privacy policy. Your details are used only to answer your enquiry.',
    successMessage: 'Thank you — your message has been received. A member of our team will be in touch shortly.',
    handoffMessage: 'We have opened an email with your details. Send it and we will be in touch shortly.',
    errorMessage: 'Something went wrong sending that. Please try again, or email us directly at',
  },
  locations: {
    caption: 'Visit us',
    heading: 'Our Locations',
    intro: 'Two sales galleries, one in each emirate.',
  },
  faq: {
    caption: 'Help',
    heading: 'Frequently Asked Questions',
    asideHeading: 'Can’t find an answer?',
    /** One sentence, split so "Ask a question" and "contact details section" can each be links. */
    aside: {
      ask: 'Ask a question',
      middle: ' or get in touch via our ',
      details: 'contact details section',
      end: '.',
    },
  },
}

/**
 * The sales line, as the property pages' Call and WhatsApp buttons and the
 * floating WhatsApp button use it. Edited in Sanity in the new site's Site
 * Settings document (schemaTypes/documents/newSiteSettings.ts).
 */
export const SITE_CONTACT = {
  phoneDisplay: '800 27',
  /** With the country code; any spaces or dashes are dropped for the link. */
  phoneNumber: '+971 800 27',
}
