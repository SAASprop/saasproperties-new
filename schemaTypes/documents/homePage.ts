import { defineArrayMember, defineField, defineType } from "sanity";
import { HOME_COPY } from "../../src/lib/home-copy";

/**
 * The new site's home page (saasproperties-new). A document of its own, not a
 * `page`: the live Astro site renders every section of its "/" page and fails
 * on any section type it does not know, so the new design's content is kept
 * where the live site never reads it. Publishing here changes only the new
 * site.
 *
 * Prefilled with the page's current copy (src/lib/home-copy.ts). The site
 * falls back to that copy for any field left empty.
 */

const { hero, introduction, portfolio } = HOME_COPY;

const EMPTY_KEEPS =
  "Leave empty to keep the site's current text.";

export default defineType({
  type: "document",
  name: "homePage",
  title: "Home Page (new site)",
  groups: [
    { name: "hero", title: "Hero", default: true },
    { name: "introduction", title: "Introduction" },
    { name: "portfolio", title: "Portfolio" },
  ],
  fields: [
    // --- Hero --------------------------------------------------------------
    defineField({
      name: "hero",
      title: "Hero",
      type: "object",
      group: "hero",
      options: { collapsible: false },
      fields: [
        defineField({ name: "eyebrow", title: "Eyebrow", type: "string", description: EMPTY_KEEPS }),
        defineField({
          name: "displayLines",
          title: "Title lines",
          type: "array",
          of: [defineArrayMember({ type: "string" })],
          description: "The big title, one line each (two reads best).",
          validation: (rule) => rule.max(3),
        }),
        defineField({ name: "placeName", title: "Place", type: "string", description: 'For example "Abu Dhabi".' }),
        defineField({ name: "placeDetail", title: "Place detail", type: "string", description: 'For example "Dubai, UAE".' }),
        defineField({ name: "summary", title: "Summary", type: "text", rows: 3 }),
        defineField({ name: "scrollHint", title: "Scroll hint", type: "string" }),
        defineField({
          name: "video",
          title: "Background video (desktop)",
          type: "file",
          options: { accept: "video/mp4" },
          description:
            "MP4, muted and looping, about 1600px wide and under 10 MB. Leave empty to keep the current Seamont film.",
        }),
        defineField({
          name: "videoMobile",
          title: "Background video (phones)",
          type: "file",
          options: { accept: "video/mp4" },
          description: "A smaller, roughly 4:3 cut for phones. Falls back to the desktop video.",
        }),
        defineField({
          name: "poster",
          title: "Poster image",
          type: "image",
          description: "Shown while the video loads: use the video's first frame.",
        }),
        defineField({
          name: "alt",
          title: "Description of the video",
          type: "string",
          description: "For screen readers.",
        }),
      ],
    }),

    // --- Introduction ------------------------------------------------------
    defineField({
      name: "introduction",
      title: "Introduction",
      type: "object",
      group: "introduction",
      options: { collapsible: false },
      fields: [
        defineField({ name: "caption", title: "Eyebrow", type: "string" }),
        defineField({
          name: "heading",
          title: "Heading",
          type: "array",
          description: "The heading in parts: tick Italic to set a part in italic gold.",
          of: [
            defineArrayMember({
              type: "object",
              name: "headingPart",
              fields: [
                defineField({ name: "text", title: "Text", type: "string" }),
                defineField({ name: "italic", title: "Italic", type: "boolean", initialValue: false }),
              ],
              preview: {
                select: { title: "text", italic: "italic" },
                prepare: ({ title, italic }) => ({ title, subtitle: italic ? "Italic" : undefined }),
              },
            }),
          ],
        }),
        defineField({
          name: "body",
          title: "Paragraphs",
          type: "array",
          of: [defineArrayMember({ type: "text", rows: 4 })],
        }),
        defineField({
          name: "figures",
          title: "Figures",
          type: "array",
          description:
            'Four reads best. The value counts up when it starts with a number: "900+" counts to 900 and keeps the "+".',
          validation: (rule) => rule.max(4),
          of: [
            defineArrayMember({
              type: "object",
              name: "figure",
              fields: [
                defineField({ name: "value", title: "Value", type: "string", validation: (rule) => rule.required() }),
                defineField({ name: "label", title: "Label", type: "string", validation: (rule) => rule.required() }),
                defineField({ name: "detail", title: "Detail", type: "string" }),
              ],
              preview: {
                select: { value: "value", label: "label" },
                prepare: ({ value, label }) => ({ title: `${value ?? ""} ${label ?? ""}`.trim() }),
              },
            }),
          ],
        }),
      ],
    }),

    // --- Portfolio ---------------------------------------------------------
    defineField({
      name: "portfolio",
      title: "Portfolio",
      type: "object",
      group: "portfolio",
      description:
        "The projects, by emirate. The same list is shown on the Our Projects page and in the menu's Projects panel.",
      options: { collapsible: false },
      fields: [
        defineField({ name: "caption", title: "Eyebrow", type: "string" }),
        defineField({ name: "heading", title: "Heading", type: "string" }),
        defineField({ name: "intro", title: "Intro", type: "string" }),
        defineField({
          name: "groups",
          title: "Emirates",
          type: "array",
          of: [
            defineArrayMember({
              type: "object",
              name: "portfolioGroup",
              fields: [
                defineField({
                  name: "place",
                  title: "Emirate",
                  type: "string",
                  validation: (rule) => rule.required(),
                }),
                defineField({
                  name: "items",
                  title: "Projects",
                  type: "array",
                  of: [
                    defineArrayMember({
                      type: "object",
                      name: "portfolioItem",
                      fields: [
                        defineField({
                          name: "property",
                          title: "Property",
                          type: "reference",
                          to: [{ type: "properties" }],
                          description:
                            "Where the project links: its page on the site, or its own website.",
                          validation: (rule) => rule.required(),
                        }),
                        defineField({
                          name: "name",
                          title: "Name",
                          type: "string",
                          description: "Leave empty to use the property's title.",
                        }),
                        defineField({
                          name: "summary",
                          title: "Summary",
                          type: "text",
                          rows: 2,
                          description: "One sentence, for the Our Projects page.",
                        }),
                        defineField({
                          name: "image",
                          title: "Cover photograph",
                          type: "image",
                          options: { hotspot: true },
                          description:
                            "Shown in a tall 4:5 frame: set the hotspot on the building. Leave empty to keep the current photograph.",
                        }),
                        defineField({
                          name: "alt",
                          title: "Description of the photograph",
                          type: "string",
                          description: "For screen readers. Update it if you change the photograph.",
                        }),
                      ],
                      preview: {
                        select: { name: "name", title: "property.title", media: "image" },
                        prepare: ({ name, title, media }) => ({ title: name || title, media }),
                      },
                    }),
                  ],
                }),
              ],
              preview: {
                select: { title: "place", items: "items" },
                prepare: ({ title, items }) => ({
                  title,
                  subtitle: `${items?.length ?? 0} projects`,
                }),
              },
            }),
          ],
        }),
      ],
    }),
  ],

  initialValue: {
    hero: {
      eyebrow: hero.eyebrow,
      displayLines: hero.displayLines,
      placeName: hero.placeName,
      placeDetail: hero.placeDetail,
      summary: hero.summary,
      scrollHint: hero.scrollHint,
      alt: hero.alt,
    },
    introduction: {
      caption: introduction.caption,
      heading: introduction.heading.map((part, i) => ({ _key: `part-${i}`, _type: "headingPart", ...part })),
      body: introduction.body,
      figures: introduction.figures.map((figure, i) => ({ _key: `figure-${i}`, _type: "figure", ...figure })),
    },
    portfolio: {
      caption: portfolio.caption,
      heading: portfolio.heading,
      intro: portfolio.intro,
      groups: portfolio.groups.map((group) => ({
        _key: group.key,
        _type: "portfolioGroup",
        place: group.place,
        items: group.items.map((item) => ({
          // The key picks the built-in cover until a photograph is uploaded.
          _key: item.key,
          _type: "portfolioItem",
          property: { _type: "reference", _ref: item.propertyId },
          name: item.name,
          summary: item.summary,
          alt: item.alt,
        })),
      })),
    },
  },

  preview: {
    prepare: () => ({ title: "Home Page", subtitle: "New site" }),
  },
});
