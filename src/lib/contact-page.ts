import type { HeroContent } from '../components/scroll-story/ScrollStoryV3'
import { LEASING_URL } from './content'
import { ROUTES } from './routes'

const asset = (file: string) => `${import.meta.env.BASE_URL}${file}`

export interface OpeningHours {
  days: string
  opens: string
  closes: string
}

export interface Gallery {
  id: string
  emirate: string
  name: string
  address: string
  phone: { display: string; tel: string }
  email: string
  hours: OpeningHours[]
  /** What Google Maps is asked to find — the address, as a search. */
  mapQuery: string
}

/** The company's line and inbox, as supplied for this page. */
const PHONE = { display: '+971-800-27', tel: '+97180027' }
const EMAIL = 'info@saasproperties.com'

const maps = {
  embed: (q: string) => `https://maps.google.com/maps?q=${encodeURIComponent(q)}&z=16&output=embed`,
  view: (q: string) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q)}`,
  directions: (q: string) => `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(q)}`,
}

/**
 * The Contact Us page's content.
 *
 * The contact details, gallery addresses and hours are as supplied by the
 * business. The hero summary and the FAQ answers are drafted from those same
 * facts and nothing else — TODO(copy): sign them off, and add questions to
 * `faq.items` as they come in; the accordion takes any number.
 */
export const CONTACT_PAGE = {
  title: 'Contact Us — SAAS Properties',

  hero: {
    variant: 'page',
    breadcrumb: [{ label: 'Home', to: ROUTES.home }, { label: 'Contact Us' }],
    eyebrow: 'Contact Us',
    place: { name: 'Abu Dhabi', detail: 'Dubai' },
    displayLines: ['Contact', 'Us'],
    name: 'Contact Us',
    standfirst: false,
    summary: 'Visit a sales gallery in Abu Dhabi or Dubai, or reach our team by phone, email or the form below.',
    media: {
      kind: 'image',
      src: asset('contact/hero/hero.webp'),
      alt: 'One Reem Island, home of the SAAS Abu Dhabi sales gallery, seen from Al Reema Street.',
    },
  } satisfies HeroContent,

  contact: {
    caption: 'Reach out to us',
    heading: 'Get in touch.',
    intro:
      'Please call, email, or complete the contact form below, and a member of our SAAS Properties team will be in touch.',
    phone: PHONE,
    email: EMAIL,
    hours: [
      { days: 'Monday to Thursday', opens: '9:00 AM', closes: '6:00 PM' },
      { days: 'Friday', opens: '10:00 AM', closes: '4:00 PM' },
    ] satisfies OpeningHours[],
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
    galleries: [
      {
        id: 'abu-dhabi',
        emirate: 'Abu Dhabi',
        name: 'SAAS Abu Dhabi Sales Gallery',
        address: 'One Reem Island Building, Al Reema Street, Al Reem Island, Shams Abu Dhabi, Abu Dhabi',
        phone: PHONE,
        email: EMAIL,
        hours: [
          { days: 'Monday to Thursday', opens: '9:00 AM', closes: '7:00 PM' },
          { days: 'Friday', opens: '10:00 AM', closes: '4:00 PM' },
        ],
        mapQuery: 'One Reem Island, Al Reema Street, Al Reem Island, Abu Dhabi',
      },
      {
        id: 'dubai',
        emirate: 'Dubai',
        name: 'SAAS Dubai Sales Gallery',
        address: 'SAAS Tower, Burj Khalifa Street, Business Bay, Dubai',
        phone: PHONE,
        email: EMAIL,
        hours: [
          { days: 'Monday to Thursday', opens: '9:00 AM', closes: '6:00 PM' },
          { days: 'Friday', opens: '10:00 AM', closes: '4:00 PM' },
        ],
        mapQuery: 'SAAS Tower, Burj Khalifa Street, Business Bay, Dubai',
      },
    ] satisfies Gallery[],
  },

  faq: {
    caption: 'Help',
    heading: 'Frequently Asked Questions',
    asideHeading: 'Can’t find an answer?',
    /** Split so "Ask a question" and "contact details" can each be links. */
    aside: {
      ask: 'Ask a question',
      middle: ' or get in touch via our ',
      details: 'contact details section',
      end: '.',
    },
    items: [
      {
        q: 'How can I arrange a viewing?',
        a: 'Call us on +971-800-27, email info@saasproperties.com, or send the form on this page, and a member of our team will arrange a time with you. You are also welcome to visit either of our sales galleries during opening hours.',
      },
      {
        q: 'Where are your sales galleries?',
        a: 'In Abu Dhabi, at One Reem Island Building on Al Reema Street, Al Reem Island. In Dubai, at SAAS Tower on Burj Khalifa Street, Business Bay.',
      },
      {
        q: 'What are your opening hours?',
        a: 'Our Abu Dhabi sales gallery is open Monday to Thursday, 9:00 AM to 7:00 PM, and Friday, 10:00 AM to 4:00 PM. Our Dubai sales gallery and our phone line are open Monday to Thursday, 9:00 AM to 6:00 PM, and Friday, 10:00 AM to 4:00 PM.',
      },
      {
        q: 'Do you offer homes for lease?',
        a: 'Leasing is handled on Fedary.',
        link: { label: 'Visit Fedary', href: LEASING_URL },
      },
    ] as { q: string; a: string; link?: { label: string; href: string } }[],
  },

  maps,
} as const
