/**
 * Single source of truth for every string, URL and data row on the site.
 * Components must import from here rather than hardcoding copy in JSX.
 *
 * PLACEHOLDER assets are marked with `TODO(asset)` — swapping them is a
 * one-file edit; no component changes are needed.
 */

import { ROUTES } from './routes';

export const BRAND = {
  name: "SAAS",
  logoInitials: "SP",
  eyebrow: "Luxury Development",
  tagline: "Landmarks for a generation that expects more.",
  email: "enquiries@saasproperties.com",
  // TODO(copy): every href below is the bare platform domain, not a SAAS
  // Properties profile. Swap in the real account URLs before launch.
  socials: [
    { label: "Instagram", href: "https://instagram.com", icon: "instagram" },
    { label: "LinkedIn", href: "https://linkedin.com", icon: "linkedin" },
    { label: "Facebook", href: "https://facebook.com", icon: "facebook" },
    { label: "YouTube", href: "https://youtube.com", icon: "youtube" },
    { label: "TikTok", href: "https://tiktok.com", icon: "tiktok" },
  ],
  // TODO(copy): placeholder number — swap in the real sales line. Both entries
  // read from this, so it only has to be changed once.
  phone: {
    display: "+971 2 123 4567",
    // E.164, digits only after the +, which is what tel: and wa.me both want.
    e164: "97121234567",
  },
} as const;

/**
 * Scroll-scrubbed flagship video. Must be encoded for seeking:
 * H.264 High, 1-second keyframe interval (-g 25), +faststart, no audio.
 * Mobile is the same footage re-encoded to 1080x1920 with letterbox bars.
 */
export const SCRUB_VIDEO = {
  // TODO(asset): replace with the imgix.video scrub-encoded MP4 (1920x1080).
  desktop:
    "https://cdn.plyr.io/static/demo/View_From_A_Blue_Moon_Trailer-1080p.mp4",
  // TODO(asset): replace with the 9:16 letterboxed re-encode (1080x1920). This
  // placeholder is landscape, so the portrait framing is not represented yet.
  mobile:
    "https://cdn.plyr.io/static/demo/View_From_A_Blue_Moon_Trailer-720p.mp4",
  poster:
    "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format,compress&w=1920&q=60",
} as const;

export const LOADER = {
  label: "SAAS Properties",
  words: ["Luxury", "Develop", "Inspire"],
  durationMs: 1100,
  completeDelayMs: 180,
  wordIntervalMs: 380,
} as const;

/**
 * The single-property page outline. Only `overview` (the hero) and `contact`
 * exist so far — the rest are the sections still to be built, and each `id` is
 * the anchor its section must carry. Links to a section that does not exist yet
 * are inert rather than broken: the observer skips missing nodes and the click
 * handler no-ops.
 */
/**
 * The bar's links, per page.
 *
 * Both lists are in-page anchors, because both pages are long single documents.
 * The ids are the section ids they scroll to, and a link whose section is not on
 * the page is skipped rather than broken — see the Navbar's highlighting.
 *
 * NAV_LINKS is kept as an alias of the property list: it was the only export
 * before there were two pages, and renaming it would touch files that have no
 * other reason to change.
 */
export const PROPERTY_NAV = [
  { label: "Overview", id: "overview" },
  { label: "Features", id: "features" },
  { label: "Gallery", id: "gallery" },
  { label: "Floor Plans", id: "floor-plan" },
  { label: "Location", id: "location" },
] as const;

/**
 * The home page's bar.
 *
 * Four items, which is the point: a company nav that lists every section reads
 * as a table of contents, and the sections are found by scrolling anyway.
 * Our Projects opens the portfolio panel instead of jumping anywhere. Contact
 * Us is added by the bar itself (see ENQUIRE).
 *
 * Leasing is handled on Fedary, so it leaves the site in a new tab.
 */
export const LEASING_URL = "https://www.fedary.com/en";

export const HOME_NAV = [
  { label: "About Us", id: "about" },
  { label: "Our Projects", id: "properties", panel: "properties" },
  { label: "Leasing", id: "leasing", href: LEASING_URL },
] as const;

/**
 * The Projects page's bar — the same four items, pointed from here. About Us
 * returns to the home page's section; Our Projects opens the same panel and,
 * pressed, scrolls to this page's grid; Contact Us lands on this page's own
 * enquiry form.
 */
/**
 * The Contact Us page's bar. Contact Us, added by the bar, lands on this page's
 * own contact section.
 */
export const CONTACT_NAV = [
  { label: "About Us", id: "about", to: ROUTES.home },
  { label: "Our Projects", id: "projects", panel: "properties", to: ROUTES.projects },
  { label: "Leasing", id: "leasing", href: LEASING_URL },
] as const;

export const PROJECTS_NAV = [
  { label: "About Us", id: "about", to: ROUTES.home },
  { label: "Our Projects", id: "projects", panel: "properties" },
  { label: "Leasing", id: "leasing", href: LEASING_URL },
] as const;

/**
 * The site bar on a project page — the same items as everywhere else, so the
 * way home is where a visitor left it. Our Projects is marked current: a
 * project page is a page inside it. The project's own sections (PROPERTY_NAV)
 * move to the project bar beneath; see components/ProjectNav.
 */
export const PROPERTY_SITE_NAV = [
  { label: "About Us", id: "about", to: ROUTES.home },
  { label: "Our Projects", id: "projects", panel: "properties", to: ROUTES.projects, current: true },
  { label: "Leasing", id: "leasing", href: LEASING_URL },
] as const;

/** @deprecated Use PROPERTY_NAV. Retained so older imports keep resolving. */
export const NAV_LINKS = PROPERTY_NAV;

export const SCROLL_STORY = {
  eyebrow: "Flagship Development",
  title: "The Ridge Residences",
  subtitle: "Ninety-two residences carved into the escarpment.",
  scrollHint: "Scroll to Explore",
  locations: [
    { name: "Jumeirah Bay", detail: "Dubai, UAE" },
    { name: "Latitude 25.2°N", detail: "Waterfront parcel" },
  ],
  travelTimes: [
    { label: "Airport", value: "18 min" },
    { label: "Downtown", value: "12 min" },
    { label: "Marina", value: "25 min" },
  ],
} as const;

/**
 * The footer, as data.
 *
 * Written as columns of typed links rather than as markup so the component
 * stays a layout and the copy stays here — adding a branch or a project is an
 * edit to this object alone.
 *
 * TODO(copy): every href below is a placeholder except the two broker addresses
 * and the phone number. Swap in the real destinations before launch; the ones
 * that have nowhere to go yet are `null`, which renders them as plain text
 * instead of as a link that goes nowhere.
 */
export const FOOTER = {
  eyebrow: "Enquiries",
  heading: "Start a conversation",
  backToTop: "Back to top",

  /** The number both enquiry columns publish. */
  salesPhone: { display: "800 27", href: "tel:80027" },

  columns: [
    {
      title: "Sales Enquiry",
      links: [
        { label: "Call 800 27", href: "tel:80027" },
        { label: "Visit SAAS Sales Gallery Abu Dhabi", href: null },
        { label: "Visit SAAS Sales Gallery Dubai", href: null },
      ],
    },
    {
      title: "For Community Management (Fedary)",
      links: [
        { label: "Call 800 27", href: "tel:80027" },
        { label: "Visit Community Management Website", href: null },
      ],
    },
    {
      title: "Broker Registration",
      links: [
        {
          label: "Dubai Branch — dxb.agents@saasproperties.com",
          href: "mailto:dxb.agents@saasproperties.com",
        },
        {
          label: "Abu Dhabi Branch — agents@saasproperties.com",
          href: "mailto:agents@saasproperties.com",
        },
      ],
    },
    {
      title: "Handed Over Projects",
      links: [
        { label: "One Reem", href: null },
        { label: "Reem Five", href: null },
        { label: "Reem Nine", href: null },
        { label: "SAAS Tower", href: null },
      ],
    },
  ],

  /** The short run of site-wide links, set apart from the columns above. */
  primary: [
    { label: "About Us", href: null },
    { label: "Contact Us", href: ROUTES.contact },
    { label: "Our Projects", href: ROUTES.projects },
    { label: "Leasing", href: LEASING_URL },
    { label: "Media", href: null },
  ],

  legal: [
    { label: "Privacy Policy", href: null },
    { label: "Terms and Conditions", href: null },
  ],

  copyright: `© ${new Date().getFullYear()} SAAS Properties LLC`,
} as const;

export const ENQUIRE = {
  label: "Contact Us",
  targetId: "contact",
} as const;
