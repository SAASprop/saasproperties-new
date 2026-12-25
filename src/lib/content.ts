/**
 * Single source of truth for every string, URL and data row on the site.
 * Components must import from here rather than hardcoding copy in JSX.
 *
 * PLACEHOLDER assets are marked with `TODO(asset)` — swapping them is a
 * one-file edit; no component changes are needed.
 */

import { ROUTES, legacyPathFor } from './routes';
import { perSite, useSiteData } from './site-data';
import { splitMarkers, stripMarkers } from './stega';
import { SITE_CONTACT } from './home-copy';

export const BRAND = {
  name: "SAAS",
  logoInitials: "SP",
  eyebrow: "Luxury Development",
  tagline: "Landmarks for a generation that expects more.",
  // The address the live site publishes everywhere (Contact Us, the fact sheets).
  email: "info@saasproperties.com",
  // The live site's accounts, as linked from its enquiry section.
  socials: [
    { label: "Instagram", href: "https://www.instagram.com/saasproperties/", icon: "instagram" },
    { label: "LinkedIn", href: "https://ae.linkedin.com/company/saas-properties", icon: "linkedin" },
    { label: "Facebook", href: "https://www.facebook.com/p/SAAS-Properties-100086726346973/", icon: "facebook" },
    { label: "YouTube", href: "https://www.youtube.com/@saasproperties", icon: "youtube" },
    { label: "TikTok", href: "https://www.tiktok.com/@saasproperties.com", icon: "tiktok" },
  ],
} as const;

/** Digits only: what tel: (after its +) and wa.me both want. */
const digitsOf = (value: string | null | undefined) => stripMarkers(value ?? "").replace(/\D/g, "");

/**
 * The sales line, 800 27, for the property pages' Call and WhatsApp buttons and
 * the floating WhatsApp button. Edited in Sanity in the new site's Site
 * Settings document, live in the Pages tab; lib/home-copy until then. (The
 * footer's "Call 800 27" is a footer link, from the live site's Settings.)
 */
export const phoneLineOf = perSite(({ settings }) => {
  const doc = settings.siteContact;
  const call = digitsOf(doc?.phoneNumber).length >= 5 ? digitsOf(doc?.phoneNumber) : digitsOf(SITE_CONTACT.phoneNumber);
  const display = doc?.phoneDisplay && stripMarkers(doc.phoneDisplay).trim() ? doc.phoneDisplay : SITE_CONTACT.phoneDisplay;
  return {
    /** As shown; may carry visual editing's markers. */
    display,
    /** For labels read aloud. */
    spoken: stripMarkers(display).trim(),
    /** E.164 digits, without the +. */
    e164: call,
    whatsapp: digitsOf(doc?.whatsappNumber).length >= 5 ? digitsOf(doc?.whatsappNumber) : call,
  };
});

export const usePhoneLine = () => phoneLineOf(useSiteData());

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
  { label: "About Us", id: "about", to: ROUTES.about, page: true },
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
  { label: "About Us", id: "about", to: ROUTES.about, page: true },
  { label: "Our Projects", id: "projects", panel: "properties", to: ROUTES.projects },
  { label: "Leasing", id: "leasing", href: LEASING_URL },
] as const;

export const PROJECTS_NAV = [
  { label: "About Us", id: "about", to: ROUTES.about, page: true },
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
  { label: "About Us", id: "about", to: ROUTES.about, page: true },
  { label: "Our Projects", id: "projects", panel: "properties", to: ROUTES.projects, current: true },
  { label: "Leasing", id: "leasing", href: LEASING_URL },
] as const;

/** The About Us page's bar: About Us is this page. */
export const ABOUT_NAV = [
  { label: "About Us", id: "about", to: ROUTES.about, page: true, current: true },
  { label: "Our Projects", id: "projects", panel: "properties", to: ROUTES.projects },
  { label: "Leasing", id: "leasing", href: LEASING_URL },
] as const;

/** Media, a blog post, and the legal pages: the company bar, pointed from here. */
export const SITE_NAV = [
  { label: "About Us", id: "about", to: ROUTES.about, page: true },
  { label: "Our Projects", id: "projects", panel: "properties", to: ROUTES.projects },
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
 * A footer link from Sanity, made one of this site's: a live-site address
 * (/en/about-us) becomes its address here (/about-us/); anything else (a full
 * URL, tel:, mailto:) is kept as written.
 */
function footerHref(url: string): string {
  return url.startsWith("/") ? (legacyPathFor(url) ?? url) : url;
}

/**
 * Small fixes to copy as typed in the Studio ("Abu dhabi"). Visual editing's
 * markers (lib/stega) go back on the end, since a trim would cut them.
 */
const tidy = (value: string) => {
  const { text, markers } = splitMarkers(value);
  return text.replace(/\bAbu dhabi\b/g, "Abu Dhabi").trim() + markers;
};

type FooterGroup = { title: string | null; links: { label: string; href: string }[] };
type FooterLink = { label: string; href: string };

/**
 * The footer: the live site's own, from the Studio's site settings, so an
 * edit there changes both sites. The live footer has three columns: the
 * enquiry routes, the site's links, and the handed-over projects. Here the
 * headed groups (the first and third columns) sit side by side, and the
 * untitled run of site links is set apart beneath them.
 */
export const footerOf = perSite(({ settings }) => {
  const columns: FooterGroup[][] = settings.footer.columns.map((column) =>
    column.map((group) => ({
      title: group.title ? tidy(group.title) : null,
      links: group.links.map((link) => ({ label: tidy(link.name), href: footerHref(link.url) })),
    })),
  );
  return {
    backToTop: "Back to top",
    /** Every group with a heading: Sales Enquiry, Community Management, Broker Registration, Handed Over Projects. */
    columns: columns.flat().filter((group) => group.title),
    /** The groups without one: About Us, Contact Us, Properties and the rest. */
    primary: columns
      .flat()
      .filter((group) => !group.title)
      .flatMap((group) => group.links),
    legal: [
      settings.footer.privacyPolicy && { label: "Privacy Policy", href: footerHref(settings.footer.privacyPolicy) },
      settings.footer.termsAndConditions && {
        label: "Terms and Conditions",
        href: footerHref(settings.footer.termsAndConditions),
      },
    ].filter((item): item is FooterLink => Boolean(item)),
    copyright: `Copyright © ${new Date().getFullYear()} SAAS Properties LLC`,
  };
});

/** The footer, live in the Studio's Pages tab (lib/site-data). */
export const useFooter = () => footerOf(useSiteData());

export const ENQUIRE = {
  label: "Contact Us",
  targetId: "contact",
} as const;
