import { defineField, defineType } from "sanity";

export default defineType({
  type: "document",
  name: "landmarks",
  title: "Landmarks",
  fields: [
    defineField({
      name: "name",
      title: "Landmark Name",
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
