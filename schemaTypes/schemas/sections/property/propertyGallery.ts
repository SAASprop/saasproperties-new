import { defineArrayMember, defineField, defineType } from "sanity";

export default defineType({
  name: "section.propertyGallery",
  title: "Property Gallery",
  type: "object",
  fields: [
    defineField({
      name: "galleryTitle",
      title: "Gallery Title",
      type: "string",
    }),
    defineField({
      name: "eyebrow",
      title: "Eyebrow",
      type: "string",
    }),
    defineField({
      name: "gallery",
      type: "array",
      of: [
        defineArrayMember({
          name: "groupItem",
          type: "object",
          fields: [
            defineField({
              name: "title",
              type: "string",
              validation: (Rule) => Rule.required(),
            }),
            defineField({
              name: "groupMedia",
              type: "array",
              of: [
                defineArrayMember({
                  name: "media",
                  type: "object",
                  fields: [
                    defineField({
                      name: "image",
                      type: "image",
                      validation: (Rule) => Rule.required(),
                      options: {
                        hotspot: true,
                      },
                      fields: [
                        defineField({
                          name: "alt",
                          type: "string",
                          title: "Caption",
                          validation: (Rule) => Rule.required(),
                        }),
                      ],
                    }),
                  ],
                  preview: {
                    select: {
                      title: "image.alt",
                      media: "image",
                    },
                    prepare: ({ title, media }) => ({
                      title,
                      media,
                    }),
                  },
                }),
              ],
            }),
          ],
          preview: {
            select: {
              title: "title",
              media: "groupMedia.0.image",
            },
            prepare({ title, media }) {
              return {
                title: title ? title : "Untitled group",
                media,
              };
            },
          },
        }),
      ],
    }),
  ],
  preview: {
    select: {
      eyebrow: "eyebrow",
      galleryTitle: "galleryTitle",
    },
    prepare(selection) {
      const { eyebrow, galleryTitle } = selection;
      return {
        title: galleryTitle ? galleryTitle : "Property Gallery",
        subtitle: eyebrow ? eyebrow : undefined,
      };
    },
  },
});
