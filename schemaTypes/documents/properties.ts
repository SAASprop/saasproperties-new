import { definePathname } from "@tinloof/sanity-studio";
import { defineField, defineType } from "sanity";
import sections from "../schemas/sections";

export default defineType({
  type: "document",
  name: "properties",
  title: "Properties",
  groups: [
    {
      name: "content",
      title: "Content",
      default: true,
    },
    {
      name: "seo",
      title: "SEO",
    },
  ],
  fields: [
    {
      type: "string",
      name: "title",
      group: "content",
    },
    {
      name: "linkType",
      title: "Link Type",
      type: "string",
      group: "content",
      options: {
        list: [
          { title: "Internal", value: "internal" },
          { title: "External", value: "external" },
        ],
        layout: "radio",
      },
      initialValue: "internal",
      description: "Select the type of link for this property",
      validation: (Rule) => Rule.required(),
    },
    definePathname({
      name: "pathname",
      group: "content",
      options: {
        folder: {
          canUnlock: false,
        },
      },
      hidden: ({ parent }) => parent?.linkType === "external",
    }),
    {
      name: "externalURL",
      title: "External URL",
      type: "url",
      group: "content",
      hidden: ({ parent }) => parent?.linkType !== "external",
      validation: (Rule) => Rule.uri({ scheme: ["http", "https"] }),
    },
    defineField({
      name: "city",
      title: "City",
      type: "string",
      group: "content",
      options: {
        list: [
          { title: "Abu Dhabi", value: "Abu Dhabi" },
          { title: "Dubai", value: "Dubai" },
        ],
        layout: "radio",
      },
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: "excerpt",
      title: "Excerpt",
      type: "alignedBlock",
      group: "content",
      description:
        "A brief summary of the property (displayed in the property card in /properties page)",
    }),
    defineField({
      name: "sectionsBody",
      title: "Sections",
      type: "array",
      group: "content",
      of: sections.map((section) => ({
        type: section.name,
      })),
      options: {
        insertMenu: {
          views: [
            {
              name: "grid",
              previewImageUrl: (type) => `/sections/${type}.png`,
            },
          ],
        },
      },
    }),
    // SEO Group Fields
    defineField({
      name: "seoTitle",
      title: "SEO Title",
      type: "string",
      description: "Page title for SEO and browser tabs",
      group: "seo",
      validation: (rule) =>
        rule
          .required()
          .max(60)
          .warning(
            "Titles over 60 characters may be truncated in search results",
          ),
    }),
    defineField({
      name: "seoDescription",
      title: "SEO Description",
      type: "text",
      description: "Meta description for SEO and social sharing",
      group: "seo",
      rows: 3,
      validation: (rule) =>
        rule
          .required()
          .max(160)
          .warning(
            "Descriptions over 160 characters may be truncated in search results",
          ),
    }),
    defineField({
      name: "seoImage",
      title: "SEO Image",
      type: "imageWithAlt",
      description: "Image for social media sharing (Open Graph, Twitter, etc.)",
      group: "seo",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "noIndex",
      title: "Hide from Search Engines",
      type: "boolean",
      description:
        "Prevent this page from appearing in Google/Bing search results. Use for draft pages or private content.",
      group: "seo",
      initialValue: false,
    }),
  ],
  preview: {
    select: {
      title: "title",
      pathname: "pathname.current",
      externalURL: "externalURL",
      media: "seoImage",
    },
    prepare({ title, pathname, media, externalURL }) {
      return {
        title,
        subtitle: pathname ? pathname : externalURL,
        media,
      };
    },
  },
});
