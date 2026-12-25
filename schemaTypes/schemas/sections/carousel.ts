import { defineField, defineType } from "sanity";

export default defineType({
  name: "section.carousel",
  title: "Carousel",
  type: "object",
  fields: [
    defineField({
      name: "title",
      type: "string",
      description:
        "Title of the carousel section, displayed prominently at the top.",
    }),
    defineField({
      name: "subtitle",
      type: "string",
      description:
        "Subtitle for the carousel section, providing additional context or information.",
    }),
    defineField({
      name: "cards",
      title: "Cards",
      type: "array",
      of: [
        {
          type: "object",
          fields: [
            defineField({
              name: "title",
              type: "string",
              description:
                "Title for each card, displayed prominently within the carousel.",
            }),
            defineField({
              name: "cardImage",
              title: "Card Image",
              type: "imageWithAlt",
              description: "Background image for each card in the carousel",
            }),
            defineField({
              name: "description",
              title: "Description",
              type: "text",
              rows: 3,
              description:
                "Description for each card, providing additional context or information.",
            }),
            defineField({
              name: "url",
              title: "URL",
              type: "string",
            }),
            defineField({
              name: "lastUpdated",
              title: "Last Updated",
              type: "string",
              description:
                "Date when this property was last updated. Format: DD November YYYY",
            }),
            defineField({
              name: "buildingPercentage",
              title: "Building Percentage",
              type: "number",
              description: "Building completion percentage (0-100).",
              validation: (Rule) => Rule.min(0).max(100).integer(),
            }),
            defineField({
              name: "includeVideo",
              title: "Include Video Button",
              type: "boolean",
              description: "Toggle to include a video button on this card.",
              initialValue: false,
            }),
            defineField({
              name: "videoSourceType",
              title: "Video Source Type",
              type: "string",
              description:
                "Choose whether to use a Cloudflare HLS URL or upload a video file. " +
                "Make sure to remove the previous source when switching.",
              options: {
                list: [
                  {
                    title: "HLS URL (Cloudflare Stream)",
                    value: "url",
                  },
                  {
                    title: "Upload Video File",
                    value: "upload",
                  },
                ],
                layout: "radio",
              },
              hidden: ({ parent }) => !parent?.includeVideo,
              initialValue: "url",
            }),
            defineField({
              name: "constructionUpdateVideo",
              title: "Construction Update Video URL (HLS)",
              type: "url",
              description: "Cloudflare HLS video URL (must end with .m3u8).",
              hidden: ({ parent }) =>
                !parent?.includeVideo || parent?.videoSourceType !== "url",
              validation: (Rule) =>
                Rule.custom((value, context) => {
                  const { includeVideo, videoSourceType } =
                    context.parent as any;
                  if (includeVideo && videoSourceType === "url" && !value) {
                    return "Video URL is required when source type is URL";
                  }
                  return true;
                }),
            }),
            defineField({
              name: "constructionUpdateVideoFile",
              title: "Upload Construction Update Video",
              type: "file",
              options: {
                accept: "video/*",
              },
              hidden: ({ parent }) =>
                !parent?.includeVideo || parent?.videoSourceType !== "upload",
              validation: (Rule) =>
                Rule.custom((value, context) => {
                  const { includeVideo, videoSourceType } =
                    context.parent as any;
                  if (includeVideo && videoSourceType === "upload" && !value) {
                    return "Video file is required when source type is Upload";
                  }
                  return true;
                }),
            }),
          ],
          preview: {
            select: {
              title: "title",
              media: "cardImage",
              subtitle: "description",
            },
            prepare({ title, media, subtitle }) {
              return {
                title,
                media,
                subtitle: subtitle || "No description",
              };
            },
          },
        },
      ],
    }),
    defineField({
      name: "videoModalDimension",
      title: "Video Modal Aspect Ratio",
      type: "string",
      description:
        "Select how the video should appear inside the modal. Choose “Desktop” for horizontal videos (16:9), or “Mobile” for vertical videos (9:16). This will be applied to all videos in the carousel.",
      options: {
        list: [
          {
            title: "Desktop - Horizontal (16:9)",
            value: "desktop",
          },
          {
            title: "Mobile - Vertical (9:16)",
            value: "mobile",
          },
        ],
        layout: "radio",
      },
      initialValue: "desktop",
    }),
    defineField({
      name: "includeButton",
      title: "Include Button",
      type: "boolean",
      description:
        "Toggle to include a button with a link on the section (shows on the right side)",
    }),
    defineField({
      name: "buttonLink",
      title: "Button Link",
      type: "string",
      hidden: ({ parent }) => !parent?.includeButton,
      validation: (Rule) =>
        Rule.custom((buttonLink, context) => {
          const parent = context.parent as any;
          if (parent?.includeButton && !buttonLink) {
            return "Button link is required when button is enabled";
          }
          return true;
        }),
    }),
    defineField({
      name: "buttonText",
      title: "Button Text",
      type: "string",
      hidden: ({ parent }) => !parent?.includeButton,
      validation: (Rule) =>
        Rule.custom((buttonText, context) => {
          const parent = context.parent as any;
          if (parent?.includeButton && !buttonText) {
            return "Button text is required when button is enabled";
          }
          return true;
        }),
    }),
    defineField({
      name: "hideOnMobile",
      title: "Hide on Mobile",
      type: "boolean",
      description: "Toggle to hide this section on mobile devices.",
    }),
  ],
  preview: {
    select: {
      title: "title",
      subtitle: "subtitle",
    },
    prepare({ title, subtitle }) {
      return {
        title: title || "Carousel Section",
        subtitle: subtitle || "Carousel section",
      };
    },
  },
});
