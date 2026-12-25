import { defineField, defineType } from "sanity";
import { CONTACT_COPY } from "../../src/lib/home-copy";

/**
 * The new site's Contact Us page (saasproperties-new): its hero, section
 * headings and form wording. Its own document for the same reason as
 * homePage: the live site renders its "/contact-us" page section by section.
 *
 * Not here: the phone, email, hours and sales galleries, and the FAQ. Those
 * are the live site's Contact Us page (Website Pages → Contact Us), shared by
 * both sites.
 *
 * Prefilled with the page's current copy; empty fields fall back to it.
 */

const { title, hero, form, locations, faq } = CONTACT_COPY;

const DETAILS_NOTE =
  "The phone, email, hours, sales galleries and questions are edited in Website Pages → Contact Us, and change the live site too.";

export default defineType({
  type: "document",
  name: "contactPage",
  title: "Contact Page (new site)",
  description: DETAILS_NOTE,
  groups: [
    { name: "hero", title: "Hero", default: true },
    { name: "form", title: "Form" },
    { name: "sections", title: "Locations & FAQ" },
  ],
  fields: [
    defineField({
      name: "title",
      title: "Browser tab title",
      type: "string",
      group: "hero",
      description: DETAILS_NOTE,
    }),
    defineField({
      name: "hero",
      title: "Hero",
      type: "object",
      group: "hero",
      options: { collapsible: false },
      fields: [
        defineField({ name: "label", title: "Label", type: "string", description: "The eyebrow and the breadcrumb." }),
        defineField({
          name: "displayLines",
          title: "Title lines",
          type: "array",
          of: [{ type: "string" }],
          validation: (rule) => rule.max(3),
        }),
        defineField({ name: "summary", title: "Summary", type: "text", rows: 3 }),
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
      name: "form",
      title: "Contact form",
      type: "object",
      group: "form",
      options: { collapsible: false },
      fields: [
        defineField({ name: "eyebrow", title: "Eyebrow", type: "string" }),
        defineField({ name: "heading", title: "Heading", type: "string" }),
        defineField({ name: "note", title: "Note under the heading", type: "string" }),
        defineField({ name: "submitLabel", title: "Submit button", type: "string" }),
        defineField({ name: "privacyNote", title: "Privacy note", type: "text", rows: 2 }),
        defineField({
          name: "successMessage",
          title: "Message when sent",
          type: "text",
          rows: 2,
        }),
        defineField({
          name: "handoffMessage",
          title: "Message when sent by email instead",
          type: "text",
          rows: 2,
          description: "Shown when the form could not send and opened the visitor's email app with the message.",
        }),
        defineField({
          name: "errorMessage",
          title: "Message when sending fails",
          type: "text",
          rows: 2,
          description: "The contact email address is added after it.",
        }),
      ],
    }),
    defineField({
      name: "locations",
      title: "Our Locations",
      type: "object",
      group: "sections",
      options: { collapsible: false },
      fields: [
        defineField({ name: "caption", title: "Eyebrow", type: "string" }),
        defineField({ name: "heading", title: "Heading", type: "string" }),
        defineField({ name: "intro", title: "Intro", type: "string" }),
      ],
    }),
    defineField({
      name: "faq",
      title: "Frequently Asked Questions",
      type: "object",
      group: "sections",
      options: { collapsible: false },
      fields: [
        defineField({ name: "caption", title: "Eyebrow", type: "string" }),
        defineField({ name: "heading", title: "Heading", type: "string" }),
        defineField({ name: "asideHeading", title: "Side heading", type: "string" }),
        defineField({
          name: "aside",
          title: "Side sentence",
          type: "object",
          description:
            'One sentence in four parts, read in order: "Ask a question" and "contact details section" are links.',
          options: { collapsible: false },
          fields: [
            defineField({ name: "ask", title: "First link", type: "string" }),
            defineField({ name: "middle", title: "Text between", type: "string" }),
            defineField({ name: "details", title: "Second link", type: "string" }),
            defineField({ name: "end", title: "Text after", type: "string" }),
          ],
        }),
      ],
    }),
  ],

  initialValue: {
    title,
    hero: { label: hero.label, displayLines: hero.displayLines, summary: hero.summary, alt: hero.alt },
    form,
    locations,
    faq,
  },

  preview: {
    prepare: () => ({ title: "Contact Page", subtitle: "New site" }),
  },
});
