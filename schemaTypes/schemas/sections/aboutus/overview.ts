import { defineField } from "sanity";

export default defineField({
  name: "section.aboutOverview",
  title: "About us Overview",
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
  ],
  preview: {
    select: {
      title: "title",
      eyebrow: "eyebrow",
    },
    prepare(selection) {
      const { title, eyebrow } = selection;
      return {
        title: eyebrow || "About Overview",
        subtitle: title || "",
      };
    },
  },
});
