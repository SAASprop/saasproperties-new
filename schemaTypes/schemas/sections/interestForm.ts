import { defineField, defineType } from "sanity";

export default defineType({
  name: "section.interestForm",
  title: "Interest Form",
  type: "object",
  fields: [
    defineField({
      name: "backgroundImage",
      title: "Background Image",
      type: "imageWithAlt",
      description: "Background image for the interest form section",
    }),
  ],
  preview: {
    prepare() {
      return {
        title: "Interest Form",
        subtitle: "Interest form section",
        // imageUrl: 'https://twemoji.maxcdn.com/v/latest/72x72/1f4cb.png',
      };
    },
  },
});
