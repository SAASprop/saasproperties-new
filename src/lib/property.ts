/**
 * Per-property page data. One property renders one page, and every property
 * with a page on saasproperties.com has one here.
 *
 * Media, body copy, facts, amenities, landmarks and documents come from the live
 * site's Sanity dataset, through src/lib/cms (see scripts/fetch-sanity.mjs).
 * What is written here is what Sanity has no field for yet: section labels,
 * and Reem Eleven's own copy, headline figures and floor-plan areas. The
 * registry of built properties is src/lib/properties.ts.
 *
 * PLACEHOLDER assets are marked with `TODO(asset)`.
 */
import SITE from "../content/site/settings.json";
import { fromSanity, type SanityProperty } from "./cms/property";
import { amenityArt, type AmenityArt } from "./amenity-art";
import { splitMarkers } from "./stega";

/**
 * Every property is expected to ship a video, but some will only ever have
 * stills — the discriminated union means a photo-only property is a first-class
 * case rather than a missing-video fallback path.
 */
export type Media =
  | {
      kind: "video";
      /** Progressive MP4. Any normal web encode works; no scrub encoding needed. */
      mp4: string;
      /**
       * A smaller rendition for phones, served below 768px. A portrait phone
       * shows only a narrow central slice of a landscape reel, so the full-width
       * file is mostly spent on pixels that are cropped away.
       */
      mp4Mobile?: string;
      /** Shown while the video loads, and used outright under reduced motion. */
      poster: string;
      /**
       * Seconds to start from, and to loop back to. Sales reels usually open on
       * a branded title card, which would sit under the page's own title; this
       * skips straight to the footage.
       */
      startTime?: number;
      alt: string;
    }
  | {
      kind: "image";
      src: string;
      alt: string;
      /** Where the crop centres, as a CSS object-position (a Sanity hotspot). */
      position?: string;
    };

export interface Property {
  /** The Sanity document's id, which the Studio's Pages tab queries it by. */
  sanityId: string;
  /** The last part of the address, e.g. "reem-eleven". */
  slug: string;
  /** The page's route, with leading and trailing slashes. */
  path: string;
  eyebrow: string;
  name: string;
  /**
   * The name broken into lines for the oversized V3 treatment, stacked one above
   * the other. Keep each line to a single short word — at that size a long line
   * either overflows or shrinks the whole block. Two lines is the design intent;
   * one still renders correctly.
   */
  displayLines: string[];
  /** The property's own wordmark. White on transparency, for the dark theme. */
  logo: string;
  /** Hero standfirst, shown before the scroll narrative begins. */
  summary: string;
  /** e.g. "Now selling" — rendered as a pill. */
  status: string;
  /** Short place label for the hero meta row — not the Location section. */
  place: { name: string; detail: string };
  scrollHint: string;
  /** Headline figures for the bottom bar. Four reads best; three is fine. */
  specs: { label: string; value: string }[];
  travelTimes: { label: string; value: string }[];
  primaryMedia: Media;
  cta: { label: string; targetId: string };
  overview: Overview;
  features: Features;
  gallery: Gallery;
  location: Location;
  floorPlans: FloorPlans;
  contact: Contact;
}

/**
 * A label/value pair in the overview section. The kind decides both the
 * treatment and whether the value animates — only a number can count up.
 */
export type OverviewStat =
  | {
      kind: "count";
      label: string;
      /** Counted up from zero on scroll, so it must be a plain number. */
      value: number;
      /** Rendered after the figure and never animated, e.g. "%", "k sq ft". */
      unit?: string;
    }
  | {
      kind: "text";
      label: string;
      value: string;
    }
  | {
      kind: "list";
      label: string;
      /**
       * Rendered as a comma-separated run, so the count is whatever this holds —
       * drop a bedroom type or add a fourth and the section follows.
       */
      values: string[];
    };

/**
 * The project's glyph set — shared by the amenity cards and the location
 * highlights. A key rather than the drawing itself, so this file stays data; the
 * shapes live in components/FeatureGlyph.
 */
export type FeatureIcon =
  // Amenities
  | "cinema"
  | "gym"
  | "pool"
  | "concierge"
  | "parking"
  | "lounge"
  | "smart"
  | "ev"
  | "sauna"
  | "bbq"
  | "security"
  | "play"
  // Location highlights
  | "wellness"
  | "airport"
  | "education"
  | "entertainment"
  | "shopping"
  | "leisure";

export interface Features {
  caption: string;
  heading: string;
  /** One or two short paragraphs introducing the list. */
  intro: string[];
  /** Full-bleed image behind the cards. */
  image: { src: string; alt: string };
  /**
   * Amenities. The grid sizes itself off however many there are. `title`,
   * `tagline` and `image` come from lib/amenity-art; `name` is the Studio's.
   */
  items: ({ name: string; icon: FeatureIcon } & AmenityArt)[];
}

/** One layout, read from the developer's own floor-plan sheet. */
export interface FloorPlan {
  /** The unit type, e.g. "Studio", "2 Bedroom". Plans are grouped by it. */
  label: string;
  /** The unit number printed on the sheet, where there is one. */
  unit: string | null;
  baths: number;
  /** Internal area, balcony, and the two together, as printed on the sheet. */
  unitSqm: number | null;
  unitSqft: number | null;
  balconySqm: number | null;
  balconySqft: number | null;
  totalSqm: number;
  totalSqft: number;
  /** The whole sheet, as the developer drew it. */
  image: string;
  /** The drawing alone, cropped clear of the sheet's captions, for the page. */
  drawing: string | null;
  /** Its pixel size, so the frame holds its shape before the image arrives. */
  drawingSize: [number, number] | null;
  /** The sheet's paper colour, so the drawing sits on its own ground. */
  paper: string;
}

export interface FloorPlans {
  caption: string;
  heading: string;
  intro: string;
  /**
   * Every layout, smallest first. Empty for a property that publishes no
   * floor-plan PDF: the section then holds only the documents.
   */
  plans: FloorPlan[];
  /**
   * Documents. A null url renders the button as a request that points at the
   * contact form, so a visitor is never handed a download that 404s.
   */
  downloads: { label: string; requestLabel: string; url: string | null }[];
  /** Shown under the plans — they are indicative until handover. */
  disclaimer: string;
}

/** One row of a unit-mix table: a unit type, how many there are, and its size range. */
export interface UnitMixRow {
  type: string;
  units: number;
  fromSqft: number;
  toSqft: number;
}

/**
 * src/content/unit-mix/<slug>.json, copied from the property's fact sheet. Not
 * shown on the site at the moment; see that folder's README.
 */
export interface UnitMix {
  source: string;
  residential: UnitMixRow[];
  commercial?: UnitMixRow[];
  parking?: number;
  /** The fact sheet's payment plan, in order; the percentages add up to 100. */
  paymentPlan?: { label: string; when: string; percent: number }[];
}

export interface Contact {
  caption: string;
  /** Stacked one line per entry, so the title reads as a display block. */
  headingLines: string[];
  body: string;
  /** The small label and the title at the head of the form panel. */
  formEyebrow: string;
  formTitle: string;
  formNote: string;
  submitLabel: string;
  privacyNote: string;
  successMessage: string;
  /** Shown when there is no endpoint and the fields were handed to a mail app. */
  handoffMessage: string;
  errorMessage: string;
  /** Full-bleed image behind the section. Where the form posts is set in lib/lead.ts. */
  image: { src: string; alt: string };
}

export interface Location {
  caption: string;
  /** Small kicker above the display heading. */
  kicker: string;
  heading: string;
  body: string;
  /**
   * Google Maps embed URL. The `pb=` form is the only one that renders without
   * an API key; it also cannot be style-configured, which is why the dark
   * treatment is applied to the iframe from the outside.
   */
  mapEmbedUrl: string;
  /**
   * Where the map opens when it is pressed. A separate field because the `pb=`
   * embed URL above is not a shareable link — pasted into a browser it renders
   * a bare tile server response, not a map. This is the ordinary Maps URL, in
   * the documented `?api=1` form so it hands off to the Google Maps app on a
   * phone rather than opening a browser tab over it.
   */
  mapLinkUrl: string;
  /** Shown on the floating locator plate. */
  coordinates: string;
  /** Travel times. `minutes` is a number so it can be padded and set in type. */
  highlights: { label: string; minutes: number; icon: FeatureIcon }[];
}

/** One switchable group of photography. */
export interface GallerySet {
  /** Stable key, also used in the URL-free switch state. */
  id: string;
  /** What the switch shows. Keep it to one word — it sits in a tight row. */
  label: string;
  /** Order is the carousel order. Mixed video and stills is expected. */
  items: (Media & { title: string })[];
}

/** One step in the house's story. */
export interface Milestone {
  /** Shown as the marker on the rule. A year, or any short token. */
  year: string;
  title: string;
  /** Two sentences at most — the photograph carries the weight here. */
  body: string;
  image: { src: string; alt: string };
}

export interface Timeline {
  caption: string;
  heading: string;
  /** One line of standfirst under the heading. */
  intro: string;
  /**
   * In order, earliest first — the way a history is written down. The page
   * reverses it and shows the newest first. The rail, the ticks and the counter
   * are all derived from this, so adding a milestone needs no change to the
   * component.
   */
  milestones: Milestone[];
}

export interface Gallery {
  caption: string;
  heading: string;
  /**
   * The switchable groups, in the order the switch lists them. The first is what
   * every gallery opens on.
   *
   * Every design on the site renders one set at a time and shares the switch, so
   * adding, removing or reordering a set here changes all of them at once — and a
   * gallery given a single set drops the switch on its own.
   */
  sets: GallerySet[];
}

export interface Overview {
  caption: string;
  /**
   * Split across spans so alternating clauses can take the italic cut, matching
   * the source design's mixed-face heading.
   */
  heading: { text: string; italic?: boolean }[];
  body: string[];
  image: { src: string; alt: string };
  stats: OverviewStat[];
}

/**
 * Assets live in /public, so they must be addressed through BASE_URL — a bare
 * "/file.mp4" resolves to the domain root and 404s on the Pages subpath. Names
 * are encoded so a filename containing spaces still resolves.
 */
const asset = (file: string) =>
  // Encoded per segment: encodeURIComponent would escape the "/" too, turning
  // floorplans/studio.jpg into floorplans%2Fstudio.jpg, which 404s.
  `${import.meta.env.BASE_URL}${file.split("/").map(encodeURIComponent).join("/")}`;

/** The enquiry section's copy. The same on every property; only the image differs. */
const CONTACT_COPY: Omit<Contact, "image"> = {
  caption: "Enquire",
  headingLines: ["Register", "Your", "Interest"],
  body: "Get in touch with SAAS Properties to explore our luxury projects and tailored opportunities.",
  formEyebrow: "Let’s Connect",
  formTitle: "Begin Your Conversation",
  formNote:
    "Share your details and a member of our team will be in touch to assist you with your enquiry.",
  submitLabel: "Submit",
  privacyNote:
    "By sending this request, you agree to our privacy policy. Your details will only be used to respond to your enquiry.",
  successMessage:
    "Thank you — your request has been received. We will be in touch shortly.",
  handoffMessage:
    "We have opened an email with your details. Send it and we will be in touch shortly.",
  errorMessage:
    "Something went wrong sending that. Please try again, or email us directly.",
};

const DISCLAIMER =
  "Plans are illustrative and may not be to scale. Areas and layouts are approximate and subject to change.";

/**
 * A display name broken into at most two lines for the oversized hero title:
 * "One Reem Island" becomes "One Reem" over "Island".
 */
function displayLinesOf(name: string): string[] {
  // Visual editing's markers ride on the last line (lib/stega).
  const { text, markers } = splitMarkers(name);
  const words = text.split(/\s+/).filter(Boolean);
  const lines =
    words.length <= 2
      ? words
      : [
          words.slice(0, Math.ceil(words.length / 2)).join(" "),
          words.slice(Math.ceil(words.length / 2)).join(" "),
        ];
  if (lines.length) lines[lines.length - 1] += markers;
  return lines;
}

/**
 * Any property, from its Sanity record alone.
 *
 * Every slot is filled from what the live site publishes. Where the design has a
 * slot Sanity has no field for, it gets a plain section label rather than
 * invented copy, and a section with nothing to show is left empty — the page
 * then leaves it out (see `sectionsOf`).
 */
/** A property's plans as scripts/extract-floorplans.py saves them. */
export interface FloorPlanRecord {
  source: string;
  plans: (Omit<
    FloorPlan,
    "unitSqm" | "unitSqft" | "balconySqm" | "balconySqft" | "drawing" | "drawingSize"
  > & {
    unitSqm?: number;
    unitSqft?: number;
    balconySqm?: number;
    balconySqft?: number;
    drawing?: string;
    drawingSize?: number[];
  })[];
}

function fromRecord(
  doc: SanityProperty,
  floorPlans?: FloorPlanRecord,
): Property {
  const cms = fromSanity(doc);
  const slug = doc.pathname.split("/").filter(Boolean).at(-1) ?? doc._id;
  const poster =
    cms.primaryMedia.kind === "video"
      ? { src: cms.primaryMedia.poster, alt: cms.primaryMedia.alt }
      : { src: cms.primaryMedia.src, alt: cms.primaryMedia.alt };
  const overviewImage = cms.overview.image ?? poster;

  const plans: FloorPlan[] = (floorPlans?.plans ?? []).map((plan) => ({
    label: plan.label,
    unit: plan.unit,
    baths: plan.baths,
    unitSqm: plan.unitSqm ?? null,
    unitSqft: plan.unitSqft ?? null,
    balconySqm: plan.balconySqm ?? null,
    balconySqft: plan.balconySqft ?? null,
    totalSqm: plan.totalSqm,
    totalSqft: plan.totalSqft,
    image: asset(plan.image),
    drawing: plan.drawing ? asset(plan.drawing) : null,
    drawingSize:
      plan.drawingSize?.length === 2 ? [plan.drawingSize[0], plan.drawingSize[1]] : null,
    paper: plan.paper,
  }));

  const stats: OverviewStat[] = [];
  if (cms.overview.units)
    stats.push({ kind: "count", label: "Units", value: cms.overview.units });
  if (cms.overview.propertyType)
    stats.push({
      kind: "text",
      label: "Property Type",
      value: cms.overview.propertyType,
    });
  if (cms.overview.bedrooms?.length)
    stats.push({
      kind: "list",
      label: "Bedrooms",
      values: cms.overview.bedrooms,
    });
  // The live site's footer lists the projects that are handed over; for those
  // that is the fact a buyer wants, in place of a completion date.
  if (SITE.handedOver.includes(slug))
    stats.push({ kind: "text", label: "Status", value: "Handed over" });
  else if (cms.overview.finishDate)
    stats.push({
      kind: "text",
      label: "Completion",
      value: cms.overview.finishDate,
    });

  return {
    sanityId: doc._id,
    slug,
    path: `${doc.pathname.replace(/\/$/, "")}/`,
    eyebrow: cms.overview.propertyType ?? "Residences",
    name: cms.name,
    displayLines: displayLinesOf(cms.name),
    logo: cms.logo ?? "",
    summary: cms.excerpt.join(" ") || cms.tagline || "",
    status: "",
    place: { name: cms.city ?? "UAE", detail: "UAE" },
    scrollHint: "Scroll to explore",
    specs: [],
    travelTimes: [],
    primaryMedia: cms.primaryMedia,
    cta: { label: "Book a viewing", targetId: "contact" },
    overview: {
      caption: "Overview",
      // The live hero's headline. The hero here already carries the name, so
      // the line written to sell the building heads its overview instead.
      heading: [{ text: cms.tagline ?? cms.name }],
      body: cms.overview.body.length > 0 ? cms.overview.body : cms.excerpt,
      image: overviewImage,
      stats,
    },
    features: {
      caption: "Features",
      heading: "Amenities",
      intro: cms.amenities.title ? [cms.amenities.title] : [],
      image: cms.backdrop ?? overviewImage,
      items: (() => {
        const names = cms.amenities.items.map((item) => amenityName(item.name));
        const art = amenityArt(slug, names, cms.backdrop ?? overviewImage);
        return cms.amenities.items.map((item, i) => ({ ...item, name: names[i], ...art[i] }));
      })(),
    },
    gallery: {
      caption: "Gallery",
      heading: cms.gallery.title ?? "Gallery",
      sets: cms.gallery.sets,
    },
    // Only drawn plans make this section. A property without them has no
    // floor-plan section (see sectionsOf), and its documents move to the
    // overview.
    floorPlans: {
      caption: "Floor Plans",
      heading: "Layouts",
      intro:
        "Choose a layout to see its plan and its areas, or take the full set away with you.",
      plans,
      downloads: cms.downloads,
      disclaimer: DISCLAIMER,
    },
    location: {
      caption: "Location",
      kicker: cms.location.kicker ?? `${cms.name} Location`,
      heading: cms.location.title ?? cms.name,
      body: cms.location.body ?? "",
      mapEmbedUrl: cms.location.mapEmbedUrl ?? "",
      mapLinkUrl:
        cms.location.map?.linkUrl ??
        `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(cms.name)}`,
      coordinates: cms.location.map?.coordinates ?? "",
      highlights: cms.location.highlights,
    },
    contact: {
      ...CONTACT_COPY,
      image: cms.contactImage ?? cms.backdrop ?? overviewImage,
    },
  };
}

/**
 * Reem Eleven's page was designed before the rest, and its copy was written for
 * it. That copy stays on top of the Sanity record; everything Sanity publishes
 * (media, body copy, facts, amenities, gallery, map, documents) still comes from
 * there.
 */
function reemEleven(base: Property): Property {
  return {
    ...base,
    eyebrow: "Residential Tower",
    logo: base.logo || asset("reem-eleven-logo.webp"),
    summary:
      "A luxury residential tower at the heart of Reem Island — furnished studios through three-bedroom homes, with resort-style amenities and lavish living spaces.",
    status: "Now selling",
    place: { name: "Reem Island", detail: "Abu Dhabi, UAE" },
    specs: [
      { label: "Homes", value: "Studio – 3 bed" },
      { label: "Furnishing", value: "Fully furnished" },
      { label: "Amenities", value: "Resort-style" },
      // No price invented here — a wrong figure on a property page is worse
      // than no figure.
      { label: "Guide price", value: "On request" },
    ],
    // TODO(copy): unverified placeholders — confirm against the real drive
    // times before this is shown to a client.
    travelTimes: [
      { label: "Corniche", value: "12 min" },
      { label: "Airport", value: "25 min" },
      { label: "Yas Island", value: "20 min" },
    ],
    overview: {
      ...base.overview,
      heading: [
        { text: "furnished living" },
        { text: "at the heart of", italic: true },
        { text: "reem island" },
      ],
      stats: [
        ...base.overview.stats,
        // Reuses `status` rather than inventing another figure — a buyer
        // scanning this block wants to know whether they can still buy.
        { kind: "text", label: "Availability", value: "Now selling" },
      ],
    },
    features: {
      ...base.features,
      heading: "Everything on site",
      intro: [
        "Reem Eleven is built around the parts of a day that happen outside the apartment — the pool before work, the gym at dusk, the parcel waiting at the desk.",
        "Every amenity below is inside the building, so none of it depends on leaving.",
      ],
      image: {
        // TODO(asset): frame from the reel, standing in until photography lands.
        src: asset("reem-features-bg.webp"),
        alt: "The tower's facade above the pool terrace, the sea beyond.",
      },
    },
    gallery: { ...base.gallery, heading: "Inside the tower" },
    location: {
      ...base.location,
      kicker: "Reem Eleven Location",
      mapLinkUrl: "https://maps.app.goo.gl/dFatwnmyHQSMvTvv7",
    },
    floorPlans: {
      ...base.floorPlans,
      intro:
        "Every home is delivered furnished. Choose a layout to see its plan and its areas, or take the full set away with you.",
    },
  };
}

/** Per-property copy written for this site, keyed by slug. */
const LOCAL: Record<string, (base: Property) => Property> = {
  "reem-eleven": reemEleven,
};

/** Short words a title leaves in lower case, unless one starts it. */
const MINOR_WORDS = new Set(["a", "an", "and", "as", "at", "by", "for", "in", "of", "on", "or", "the", "to", "with"]);

/**
 * An amenity's name as typed in the Studio, in one consistent title case:
 * "Rooftop pool with relaxation area" and "Parking With Personal Storage
 * Spaces" become "Rooftop Pool with Relaxation Area" and "Parking with
 * Personal Storage Spaces". Only a word's first letter is changed, so
 * acronyms and names keep their own capitals (EV, CCTV, VLED, Bonvoy™).
 */
export function amenityName(name: string): string {
  // Visual editing's markers go back on the end (lib/stega).
  const { text, markers } = splitMarkers(name);
  return text
    .replace(/\bChildrens[’']/g, "Children’s")
    .trim()
    .split(/\s+/)
    .map((word, i) => {
      const lower = word.toLowerCase();
      if (i > 0 && MINOR_WORDS.has(lower)) return lower;
      return word.charAt(0).toUpperCase() + word.slice(1);
    })
    .join(" ") + markers;
}

/** A property's page data: its Sanity record, plus any copy written for it here. */
export function buildProperty(
  doc: SanityProperty,
  floorPlans?: FloorPlanRecord,
): Property {
  const base = fromRecord(doc, floorPlans);
  return LOCAL[base.slug]?.(base) ?? base;
}

/**
 * The sections a property has something to show in. The page renders only
 * these, and the project bar lists only these, so a property with no floor
 * plans has neither an empty section nor a link to one.
 */
export function sectionsOf(property: Property) {
  const { overview, features, gallery, floorPlans, location } = property;
  return {
    stats: overview.stats.length > 0,
    features: features.items.length > 0,
    gallery: gallery.sets.length > 0,
    // Drawn plans only. Documents alone don't make the section: they are
    // offered in the overview instead.
    floorPlans: floorPlans.plans.length > 0,
    location: location.mapEmbedUrl.length > 0,
  };
}

/** The project bar's links, for the sections this property has. */
export function propertyNav(
  property: Property,
): { label: string; id: string }[] {
  const has = sectionsOf(property);
  return [
    { label: "Overview", id: "overview" },
    ...(has.features ? [{ label: "Features", id: "features" }] : []),
    ...(has.gallery ? [{ label: "Gallery", id: "gallery" }] : []),
    ...(has.floorPlans
      ? [
          { label: "Floor Plans", id: "floor-plan" },
        ]
      : []),
    ...(has.location ? [{ label: "Location", id: "location" }] : []),
  ];
}

/**
 * The company's history, shown on the home page. Written alongside Reem
 * Eleven's page, so it lives here rather than in Sanity.
 */
export const TIMELINE: Timeline = {
  caption: "Legacy",
  heading: "Fifteen years on one island",
  intro:
    "Reem Eleven is not a first attempt. It is what a decade and a half of building on Reem Island has taught us, gathered into a single tower.",
  /*
   * The years and the three named towers are the real portfolio — the same
   * projects the footer lists as handed over — so the section reads as this
   * developer's own record rather than as a generic "our journey" panel.
   *
   * TODO(copy): the dates and the founding account come from the brief rather
   * than from the company. Confirm both before launch.
   */
  milestones: [
    {
      year: "2011",
      title: "The Vision",
      body: "A single conviction: that an island this close to the capital deserved architecture equal to its ambition. The first parcel was bought before there was a road to it.",
      image: {
        src: asset("gallery/exterior/reem-eleven-3.webp"),
        alt: "A tower facade at dusk, lit balconies stepping up against the Abu Dhabi skyline.",
      },
    },
    {
      year: "2015",
      title: "Curated Ground",
      body: "Acquisition became selection. From then on we took only the sites that could be made exceptional, and turned down considerably more than we bought.",
      image: {
        src: asset("gallery/exterior/reem-eleven-1.webp"),
        alt: "An infinity pool on a podium deck, a mature olive at its centre and open sea beyond.",
      },
    },
    {
      year: "2019",
      title: "Craft Without Borders",
      body: "Ateliers in Milan, Copenhagen and Kyoto joined the drawings. The detailing changed first, then the expectations of everyone building beside us.",
      image: {
        src: asset("gallery/interior/reem-eleven-int-1.webp"),
        alt: "An open living and dining room with herringbone floors and full-height glazing to the water.",
      },
    },
    {
      year: "2023",
      title: "Three Landmarks",
      body: "One Reem, Reem Five and Reem Nine handed over in sequence. Together they hold more than nine hundred residences, and no two of them look alike.",
      image: {
        src: asset("gallery/exterior/reem-eleven-2.webp"),
        alt: "A pool terrace with loungers along one edge and the city skyline behind.",
      },
    },
    {
      year: "2026",
      title: "Reem Eleven",
      body: "The eleventh address, and the fullest expression of the ten before it. Delivered furnished, down to the last fitting.",
      image: {
        src: asset("gallery/exterior/reem-eleven-4.webp"),
        alt: "A shaded terrace bar beside the pool, loungers along the water and the sea beyond.",
      },
    },
  ],
};
