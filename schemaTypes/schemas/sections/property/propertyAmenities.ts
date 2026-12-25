import { defineField, defineType } from "sanity";

export default defineType({
  name: "section.propertyAmenities",
  title: "Property Amenities",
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
      name: "amenities",
      type: "array",
      title: "Amenities",
      of: [
        {
          type: "object",
          fields: [
            {
              name: "amenity",
              type: "reference",
              to: [{ type: "amenities" }],
              title: "Amenity",
              validation: (Rule) => Rule.required(),
            },
            {
              name: "amenityName",
              type: "string",
              title: "Amenity Name",
              description:
                "The name of the amenity that will display in the website",
              validation: (Rule) => Rule.required(),
            },
          ],
          preview: {
            select: {
              amenityName: "amenityName",
            },
            prepare(selection) {
              const { amenityName } = selection;
              return {
                title: amenityName || "Amenity",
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
