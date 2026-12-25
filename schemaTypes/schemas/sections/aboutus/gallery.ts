import { defineField } from "sanity";

export default defineField({
  name: "section.aboutGallery",
  title: "About us Gallery",
  type: "object",
  fields: [
    defineField({
      name: "title",
      title: "Title",
      type: "string",
    }),
    defineField({
      name: "images",
      title: "Gallery Images",
      type: "array",
      of: [
        {
          type: "object",
          fields: [
            defineField({
              name: "imageTitle",
              title: "Image Title",
              type: "string",
            }),
            defineField({
              name: "image",
              title: "Image",
              type: "imageWithAlt",
              options: { hotspot: true },
            }),
          ],
          preview: {
            select: {
              title: "imageTitle",
              media: "image",
            },
            prepare(selection) {
              const { title, media } = selection;
              return {
                title: title || "Untitled Image",
                media,
              };
            },
          },
        },
      ],
    }),
  ],
  preview: {
    select: {
      title: "title",
    },
    prepare(selection) {
      const { title } = selection;
      return {
        title: title || "About Overview",
        subtitle: "About us gallery section",
      };
    },
  },
});
