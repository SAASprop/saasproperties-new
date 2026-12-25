import { defineField } from "sanity";

export default defineField({
  name: "section.info",
  title: "Info Section",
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
      name: "infoBody",
      title: "Info Body",
      type: "alignedBlock",
    }),
    defineField({
      name: "infoImage",
      title: "Info Image",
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
        title: eyebrow || "Info Section",
        subtitle: title || "",
      };
    },
  },
});
