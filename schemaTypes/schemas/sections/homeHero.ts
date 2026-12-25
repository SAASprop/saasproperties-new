import { defineField } from "sanity";

export default defineField({
  name: "section.hero",
  title: "Home Hero",
  type: "object",
  fields: [
    defineField({
      name: "urlTitle",
      title: "URL Title",
      type: "string",
      description: "Display text for the URL link",
    }),
    defineField({
      name: "url",
      title: "URL",
      type: "string",
    }),
    defineField({
      name: "logoImage",
      title: "Logo Image",
      type: "imageWithAlt",
      description: "Logo in the center of the hero section",
    }),
    defineField({
      name: "backgroundType",
      title: "Background Type",
      type: "string",
      options: {
        list: [
          { title: "Image", value: "image" },
          { title: "Video", value: "video" },
        ],
        layout: "radio",
      },
      description: "Choose whether to use an image or video as background",
    }),
    defineField({
      name: "backgroundImage",
      title: "Background Image",
      type: "imageWithAlt",
      description: "Background image for the hero section",
      hidden: ({ parent }) => parent?.backgroundType !== "image",
    }),
    defineField({
      name: "backgroundImageMobile",
      title: "Background Image (Mobile)",
      type: "imageWithAlt",
      description:
        "Optional. On phones the hero is about as tall as it is wide, so a " +
        "wide image gets heavily cropped at the sides. Add a portrait or " +
        "square crop here for screens under 768px. Leave empty to use the " +
        "main background image on every screen.",
      hidden: ({ parent }) => parent?.backgroundType !== "image",
    }),
    defineField({
      name: "imageAlignment",
      title: "Image Alignment",
      type: "string",
      options: {
        list: [
          { title: "Center", value: "center" },
          { title: "Left", value: "left" },
          { title: "Right", value: "right" },
        ],
        layout: "radio",
      },
      description: "Align the image to center, left, or right",
    }),
    defineField({
      name: "backgroundVideo",
      title: "Background Video",
      type: "string",
      description:
        "Paste either the Cloudflare Stream video ID (e.g. ea95132c15732412d22c1476fa83f27a) " +
        "or a full HLS manifest URL ending in .m3u8. An /iframe or /watch link works too.",
      hidden: ({ parent }) => parent?.backgroundType !== "video",
    }),
    defineField({
      name: "backgroundVideoMobile",
      title: "Background Video (Mobile)",
      type: "string",
      description:
        "Optional. On phones the hero is about as tall as it is wide, so a " +
        "landscape video loses roughly half its width to cropping. Upload a " +
        "portrait or square cut of the clip and paste its ID or manifest URL " +
        "here. Leave empty to use the same video on all screens.",
      hidden: ({ parent }) => parent?.backgroundType !== "video",
    }),
    defineField({
      name: "addVideo",
      title: "Add a video (play button)?",
      type: "boolean",
      description: "Toggle to upload an additional video to the hero section",
    }),
    defineField({
      name: "video",
      title: "Video",
      type: "file",
      description: "Upload a video file",
      options: {
        accept: "video/*",
      },
      hidden: ({ parent }) => !parent?.addVideo,
    }),
  ],
  preview: {
    select: {
      urlTitle: "urlTitle",
      url: "url",
      backgroundType: "backgroundType",
    },
    prepare(selection) {
      const { urlTitle, url, backgroundType } = selection;
      const backgroundInfo = backgroundType
        ? `${backgroundType} background`
        : "No background";
      const urlInfo = urlTitle
        ? `${urlTitle}`
        : url
          ? `URL: ${url}`
          : "No URL provided";

      return {
        title: "Hero Section",
        subtitle: `${urlInfo} • ${backgroundInfo}`,
      };
    },
  },
});
