import { defineField, defineType } from "sanity";

export default defineType({
  name: "section.newsCarousel",
  title: "News Carousel",
  type: "object",
  fields: [
    defineField({
      name: "title",
      type: "string",
      description:
        "Title of the carousel section, displayed prominently at the top.",
      validation: (Rule) => Rule.required().error("This field is required"),
    }),
    defineField({
      name: "subtitle",
      type: "string",
      description:
        "Subtitle for the carousel section, providing additional context or information. (News will automatically show in a carousel when you add this section, to add new news go to the news section)",
      validation: (Rule) => Rule.required().error("This field is required"),
    }),
    defineField({
      name: "includeButton",
      title: "Include Button",
      type: "boolean",
      description:
        "Toggle to include a button with a link on the section (shows on the right side)",
    }),
    defineField({
      name: "buttonLink",
      title: "Button Link",
      type: "string",
      hidden: ({ parent }) => !parent?.includeButton,
      validation: (Rule) =>
        Rule.custom((buttonLink, context) => {
          const parent = context.parent as any;
          if (parent?.includeButton && !buttonLink) {
            return "Button link is required when button is enabled";
          }
          return true;
        }),
    }),
    defineField({
      name: "buttonText",
      title: "Button Text",
      type: "string",
      hidden: ({ parent }) => !parent?.includeButton,
      validation: (Rule) =>
        Rule.custom((buttonText, context) => {
          const parent = context.parent as any;
          if (parent?.includeButton && !buttonText) {
            return "Button text is required when button is enabled";
          }
          return true;
        }),
    }),
    defineField({
      name: "hideOnMobile",
      title: "Hide on Mobile",
      type: "boolean",
      description: "Toggle to hide this section on mobile devices.",
    }),
  ],
  preview: {
    select: {
      title: "title",
      subtitle: "subtitle",
    },
    prepare({ title, subtitle }) {
      return {
        title: title || "News Carousel Section",
        subtitle: subtitle || "News carousel section",
      };
    },
  },
});
