import { defineField, defineType } from "sanity";

export default defineType({
  name: "section.map",
  title: "Map Section",
  type: "object",
  fields: [
    defineField({
      name: "mapTitleText",
      title: "Map Title Text",
      type: "string",
      description: "Title text displayed above the map.",
    }),
    defineField({
      name: "mapImage",
      title: "Map Image",
      type: "image",
      description: "Upload an image of the map.",
      options: {
        hotspot: true,
      },
    }),
    defineField({
      name: "mapUrl",
      title: "Map URL",
      type: "url",
      description: "URL to the map location.",
    }),
  ],
  preview: {
    select: {
      title: "mapTitleText",
      url: "mapUrl",
    },
    prepare({ title, url }) {
      return {
        title: title || "Map Section",
        subtitle: url || "No URL provided",
      };
    },
  },
});
