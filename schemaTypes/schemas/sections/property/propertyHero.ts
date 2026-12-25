import { defineField } from "sanity";

export default defineField({
  name: "section.propertyHero",
  title: "Property Hero",
  type: "object",
  fields: [
    defineField({
      name: "propertyHeroTitle",
      title: "Property Hero Title",
      type: "string",
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: "propertyBackgroundImage",
      title: "Property Background Image",
      type: "imageWithAlt",
      options: {
        hotspot: true,
      },
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: "logoFormat",
      title: "Logo Format",
      type: "string",
      options: {
        list: [
          { title: "Image Format", value: "image" },
          { title: "SVG Format", value: "svg" },
        ],
        layout: "radio",
      },
      initialValue: "image",
    }),
    defineField({
      name: "logoImg",
      title: "Logo in image format",
      type: "imageWithAlt",
      hidden: ({ parent }) => parent?.logoFormat !== "image",
    }),
    defineField({
      name: "logo",
      title: "Logo in svg format",
      type: "inlineSvg",
      hidden: ({ parent }) => parent?.logoFormat !== "svg",
    }),
    defineField({
      name: "showRegisterButton",
      title: "Show Register Your Interest Button",
      type: "boolean",
      initialValue: false,
      options: {
        layout: "switch",
      },
      description: "Toggle to show or hide the register interest button",
    }),
    defineField({
      name: "enableVideo",
      title: "Video Turn On Switch",
      type: "boolean",
      initialValue: false,
    }),
    defineField({
      name: "videoSourceType",
      title: "Video Source Type",
      type: "string",
      description:
        "Please make sure you remove the previous video URL or uploaded file when switching between source types to avoid any errors.",
      options: {
        list: [
          { title: "HLS URL (Cloudflare Stream)", value: "url" },
          { title: "Upload Video File", value: "upload" },
        ],
        layout: "radio",
      },
      hidden: ({ parent }) => !parent?.enableVideo,
      initialValue: "url",
    }),
    defineField({
      name: "videoUrl",
      title: "Video URL (HLS)",
      type: "url",
      description:
        "Write the HLS video URL from Cloudflare Stream (ends with .m3u8)",
      hidden: ({ parent }) =>
        !parent?.enableVideo || parent?.videoSourceType !== "url",
      validation: (Rule) =>
        Rule.custom((value, context) => {
          const { enableVideo, videoSourceType } = context.parent as any;
          if (enableVideo && videoSourceType === "url" && !value) {
            return "Video URL is required when Video is enabled and source is URL";
          }
          return true;
        }),
    }),
    defineField({
      name: "videoFile",
      title: "Upload Video File",
      type: "file",
      options: {
        accept: "video/*",
      },
      hidden: ({ parent }) =>
        !parent?.enableVideo || parent?.videoSourceType !== "upload",
      validation: (Rule) =>
        Rule.custom((value, context) => {
          const { enableVideo, videoSourceType } = context.parent as any;
          if (enableVideo && videoSourceType === "upload" && !value) {
            return "Video file is required when source type is Upload";
          }
          return true;
        }),
    }),
    defineField({
      name: "addSaasWorldUrl",
      title: "Add SAAS World URL?",
      type: "boolean",
      initialValue: false,
      options: {
        layout: "switch",
      },
      description: "Toggle to add a SAAS World URL to this section",
    }),
    defineField({
      name: "saasWorldUrl",
      title: "SAAS World URL",
      type: "url",
      description: "Enter the SAAS World URL",
      hidden: ({ parent }) => !parent?.addSaasWorldUrl,
    }),
  ],
  preview: {
    select: {
      title: "propertyHeroTitle",
      videoUrl: "videoUrl",
    },
    prepare(selection) {
      const { title, videoUrl } = selection;
      return {
        title: title || "No title",
        subtitle: videoUrl ? "Hero Video Section" : "Hero Image Section",
      };
    },
  },
});
