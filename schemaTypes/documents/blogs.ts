import { definePathname } from "@tinloof/sanity-studio";
import { defineField, defineType } from "sanity";
import { mismatchedBlogUrls, parseJsonLd } from "../../src/utils/jsonLd";

export default defineType({
  type: "document",
  name: "blogs",
  title: "Blogs",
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
    defineField({
      name: "blogTitle",
      title: "Blog Title",
      type: "string",
      group: "content",
      validation: (Rule) => Rule.required().min(1).max(100),
    }),
    defineField({
      name: "body",
      title: "Body",
      type: "alignedBlock",
      group: "content",
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: "blogImage",
      title: "Blog Image",
      type: "imageWithAlt",
      group: "content",
      options: { hotspot: true },
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: "linkType",
      title: "Link Type",
      type: "string",
      description:
        "Select the type of link for the blog post (Internal is for blogs that exist in the website, and External is for blogs that link to other websites)",
      options: {
        list: [
          { title: "Internal", value: "internal" },
          { title: "External", value: "external" },
        ],
        layout: "radio",
      },
      initialValue: "internal",
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: "internalLink",
      title: "Internal Link",
      type: "slug",
      group: "content",
      description:
        'Click the generate button to create a link from the blog (make sure the link starts with "/")',
      options: {
        source: "blogTitle",
        slugify: (input) =>
          "/" +
          input
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, "-")
            .replace(/(^-|-$)+/g, ""),
      },
      hidden: ({ parent }) => parent?.linkType !== "internal",
      validation: (Rule) =>
        Rule.required().custom((slug) => {
          if (!slug?.current) return "Slug is required";
          if (!slug.current.startsWith("/")) {
            return 'The link must start with "/"';
          }
          return true;
        }),
    }),
    defineField({
      name: "externalLink",
      title: "External Link",
      type: "url",
      group: "content",
      hidden: ({ parent }) => parent?.linkType !== "external",
    }),
    defineField({
      name: "releaseDate",
      title: "Release Date",
      type: "date",
      group: "content",
      options: {
        dateFormat: "DD MMMM, YYYY",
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
      name: "schemaMarkup",
      title: "Schema Code (JSON-LD)",
      type: "text",
      description:
        'Paste the schema code from the SEO brief. The <script type="application/ld+json"> tags are optional. Every URL in it must match this blog\'s link: /en/media/blogs/<slug>/',
      group: "seo",
      rows: 15,
      validation: (rule) =>
        rule.custom((value: string | undefined, context) => {
          if (!value?.trim()) return true;
          const result = parseJsonLd(value);
          if (!result.ok) return result.error;

          const slug = (
            context.document?.internalLink as { current?: string } | undefined
          )?.current;
          if (!slug) return true;
          const wrong = mismatchedBlogUrls(result.json, slug);
          return wrong.length
            ? {
                message: `These URLs don't match this blog's link (check for missing hyphens when copying from a PDF): ${wrong.join(", ")}`,
                level: "warning",
              }
            : true;
        }),
    }),
  ],
  preview: {
    select: {
      title: "blogTitle",
      releaseDate: "releaseDate",
      media: "seoImage",
    },
    prepare(selection) {
      const { title, releaseDate, media } = selection;
      let formattedDate = "";
      if (releaseDate) {
        const dateObj = new Date(releaseDate);
        const day = String(dateObj.getDate()).padStart(2, "0");
        const month = String(dateObj.getMonth() + 1).padStart(2, "0");
        const year = dateObj.getFullYear();
        formattedDate = `${day}/${month}/${year}`;
      }
      return {
        title,
        subtitle: releaseDate ? `Release: ${formattedDate}` : "",
        media,
      };
    },
  },
});
