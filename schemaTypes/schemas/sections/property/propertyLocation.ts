import { defineField, defineType } from "sanity";

export default defineType({
  name: "section.propertyLocation",
  title: "Property Location",
  type: "object",
  fields: [
    defineField({
      name: "title",
      title: "Title",
      type: "string",
    }),
    defineField({
      name: "eyebrow",
      title: "Eyebrow",
      type: "string",
    }),
    defineField({
      name: "body",
      title: "Body",
      type: "text",
    }),
    defineField({
      name: "mapType",
      title: "Map Display Type",
      type: "string",
      options: {
        list: [
          { title: "Google Map URL", value: "url" },
          { title: "Image", value: "image" },
        ],
        layout: "radio",
      },
      initialValue: "url",
      validation: (Rule) => Rule.required(),
      description:
        "Choose how to display the map: as a Google Map url or as an image.",
    }),
    defineField({
      name: "googlemapurl",
      title: "Google Map URL",
      description:
        "URL to the Google Map location of the property. This will be used to embed the map.",
      type: "url",
      hidden: ({ parent }) => parent?.mapType !== "url",
    }),
    defineField({
      name: "mapImage",
      title: "Property Map Image",
      type: "imageWithAlt",
      description: "Image of the property location on the map.",
      options: {
        hotspot: true,
      },
      hidden: ({ parent }) => parent?.mapType !== "image",
    }),
    defineField({
      name: "landmarks",
      type: "array",
      title: "Landmarks",
      of: [
        {
          type: "object",
          fields: [
            {
              name: "landmark",
              type: "reference",
              to: [{ type: "landmarks" }],
              title: "Landmark",
              validation: (Rule) => Rule.required(),
            },
            {
              name: "minutes",
              type: "number",
              title: "Minutes",
              validation: (Rule) => Rule.required(),
            },
          ],
          preview: {
            select: {
              landmarkName: "landmark.name",
              minutes: "minutes",
            },
            prepare(selection) {
              const { landmarkName, minutes } = selection;
              return {
                title: landmarkName || "Landmark",
                subtitle: minutes !== undefined ? `${minutes} min` : undefined,
              };
            },
          },
        },
      ],
      validation: (Rule) => Rule.unique(),
    }),
  ],
  preview: {
    select: {
      title: "title",
      eyebrow: "eyebrow",
    },
    prepare(selection) {
      const { title, eyebrow } = selection;
      return {
        title: eyebrow ? eyebrow : undefined,
        subtitle: title ? title : undefined,
      };
    },
  },
});
