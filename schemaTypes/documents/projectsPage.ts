import { defineField, defineType } from "sanity";
import { PROJECTS_COPY } from "../../src/lib/home-copy";

/**
 * The new site's Our Projects page (saasproperties-new), at /properties/. Its
 * own document for the same reason as homePage: the live site's "/properties"
 * page is rendered by the live site, section by section. The projects
 * themselves are the Home Page document's portfolio.
 *
 * Prefilled with the page's current copy; empty fields fall back to it.
 */

const { title, hero, index } = PROJECTS_COPY;

export default defineType({
  type: "document",
  name: "projectsPage",
  title: "Projects Page (new site)",
  fields: [
    defineField({
      name: "title",
      title: "Browser tab title",
      type: "string",
    }),
    defineField({
      name: "hero",
      title: "Hero",
      type: "object",
      options: { collapsible: false },
      fields: [
        defineField({
          name: "label",
          title: "Label",
          type: "string",
          description: "The eyebrow and the breadcrumb.",
        }),
        defineField({
          name: "displayLines",
          title: "Title lines",
          type: "array",
          of: [{ type: "string" }],
          validation: (rule) => rule.max(3),
        }),
        defineField({
          name: "summary",
          title: "Summary",
          type: "text",
          rows: 3,
          description: "{count} is replaced with the number of projects in the portfolio.",
        }),
        defineField({
          name: "image",
          title: "Background photograph",
          type: "image",
          options: { hotspot: true },
          description: "Leave empty to keep the current photograph.",
        }),
        defineField({
          name: "alt",
          title: "Description of the photograph",
          type: "string",
          description: "For screen readers. Update it if you change the photograph.",
        }),
      ],
    }),
    defineField({
      name: "index",
      title: "Project grid",
      type: "object",
      options: { collapsible: false },
      fields: [
        defineField({ name: "caption", title: "Eyebrow", type: "string" }),
        defineField({ name: "heading", title: "Heading", type: "string" }),
        defineField({ name: "all", title: '"All" filter label', type: "string" }),
        defineField({ name: "filterLabel", title: "Filter label (for screen readers)", type: "string" }),
        defineField({ name: "viewProject", title: '"View project" label', type: "string" }),
        defineField({ name: "enquire", title: '"Enquire" label', type: "string" }),
      ],
    }),
  ],

  initialValue: {
    title,
    hero: {
      label: hero.label,
      displayLines: hero.displayLines,
      summary: hero.summary,
      alt: hero.alt,
    },
    index,
  },

  preview: {
    prepare: () => ({ title: "Projects Page", subtitle: "New site" }),
  },
});
