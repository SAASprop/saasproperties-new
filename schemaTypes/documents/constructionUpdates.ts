import { defineField, defineType } from "sanity";

export default defineType({
  type: "document",
  name: "constructionUpdates",
  title: "Construction Updates",
  fields: [
    defineField({
      name: "name",
      title: "Construction Update Title",
      type: "string",
      validation: (Rule) => Rule.required().min(1).max(100),
    }),
  ],
  preview: {
    select: {
      title: "name",
    },
  },
});
