import { defineField } from "sanity";

export default defineField({
  name: "section.innerHero",
  title: "Inner Hero",
  type: "object",
  fields: [
    defineField({
      name: "innerHeroTitle",
      title: "Hero Title",
      type: "string",
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: "backgroundImage",
      title: "Background Image",
      type: "imageWithAlt",
      description: "Background image for the hero section",
      validation: (Rule) => Rule.required(),
    }),
  ],
  preview: {
    select: {
      innerHeroTitle: "innerHeroTitle",
    },
    prepare(selection) {
      const { innerHeroTitle } = selection;

      return {
        title: "Hero Section",
        subtitle: `${innerHeroTitle}`,
        // imageUrl: 'https://twemoji.maxcdn.com/v/latest/72x72/1f5bc.png',
      };
    },
  },
});
