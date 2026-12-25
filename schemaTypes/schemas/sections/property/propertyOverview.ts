import { defineField, defineType } from "sanity";

export default defineType({
  name: "section.propertyOverview",
  title: "Property Overview",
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
      name: "overviewBody",
      title: "Overview Body",
      type: "alignedBlock",
    }),
    defineField({
      name: "overviewImage",
      title: "Overview Image",
      type: "imageWithAlt",
      options: { hotspot: true },
    }),
    defineField({
      name: "units",
      title: "Units",
      type: "number",
    }),
    defineField({
      name: "propertySize",
      title: "Property Size",
      type: "string",
    }),
    defineField({
      name: "propertyType",
      title: "Property Type",
      type: "string",
    }),
    defineField({
      name: "bedrooms",
      title: "Bedrooms",
      type: "string",
    }),
    defineField({
      name: "links",
      title: "Links",
      type: "array",
      of: [
        defineField({
          name: "fileLink",
          title: "File Link",
          type: "object",
          fields: [
            defineField({
              name: "title",
              title: "Title",
              type: "string",
            }),
            defineField({
              name: "file",
              title: "File",
              type: "file",
            }),
            defineField({
              name: "openInNewWindow",
              title: "Open in New Window",
              type: "boolean",
              initialValue: false,
              options: { layout: "switch" },
            }),
          ],
        }),
      ],
    }),
    defineField({
      name: "propertyFinishDate",
      title: "Property Finish Date",
      type: "string",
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
