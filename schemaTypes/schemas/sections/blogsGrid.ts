import { defineField, defineType } from "sanity";

export default defineType({
  name: "section.blogsGrid",
  title: "Blogs Grid",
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
        title: "Blogs Grid",
        subtitle: "Automatically adds blog posts in a grid layout",
      };
    },
  },
});
