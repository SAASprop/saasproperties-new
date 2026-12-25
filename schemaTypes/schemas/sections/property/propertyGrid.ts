import { defineField, defineType } from "sanity";

export default defineType({
  name: "section.propertyGrid",
  title: "Property Grid",
  type: "object",
  fields: [
    defineField({
      name: "title",
      title: "Title",
      type: "string",
    }),
  ],
  preview: {
    prepare() {
      return {
        title: "Properties Grid",
        subtitle: "Automatically adds properties in a grid layout",
      };
    },
  },
});
