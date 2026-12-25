import { definePathname } from "@tinloof/sanity-studio";
import { defineField, defineType } from "sanity";
import sections from "../schemas/sections";

// // Define emoji URLs for each section type
// const sectionImageUrls: Record<string, string> = {
//     'section.hero': 'https://twemoji.maxcdn.com/v/latest/72x72/1f5bc.png',
//     'section.interestForm':
//         'https://twemoji.maxcdn.com/v/latest/72x72/1f4cb.png',
// }

// // Default emoji for sections without specific emojis
// const defaultSectionEmoji =
//     'https://twemoji.maxcdn.com/v/latest/72x72/1f4c4.png'

export default defineType({
  type: "document",
  name: "page",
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
    definePathname({
      name: "pathname",
      group: "content",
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
              // previewImageUrl: (type: string) => {
              //     return (
              //         sectionImageUrls[type] ||
              //         defaultSectionEmoji
              //     )
              // },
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
      media: "seoImage",
    },
    prepare({ title, pathname, media }) {
      return {
        title,
        subtitle: pathname ? `${pathname}` : "",
        media,
      };
    },
  },
});
