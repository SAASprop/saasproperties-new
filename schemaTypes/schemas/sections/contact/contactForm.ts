import { defineField } from "sanity";

export default defineField({
  name: "section.contactForm",
  title: "Contact Form",
  type: "object",
  fields: [
    defineField({
      name: "title",
      title: "Title",
      type: "string",
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: "eyebrow",
      title: "Eyebrow",
      type: "string",
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: "description",
      title: "Description",
      type: "text",
      rows: 3,
    }),
    {
      name: "phone",
      title: "Phone",
      type: "string",
      description: "Phone number (e.g. +971-800-27)",
      validation: (Rule) =>
        Rule.regex(/^[+\d-]+$/).warning("Only numbers, +, and - allowed"),
    },
    {
      name: "email",
      title: "Email",
      type: "email",
      description: "Contact email address",
      validation: (Rule) => Rule.email(),
    },
    {
      name: "workingDays",
      title: "Working Days",
      type: "string",
      description: "From which day to which day (e.g. Monday to Thursday)",
    },
    {
      name: "workingHours",
      title: "Working Hours",
      type: "string",
      description: "From what time to what time (e.g. 9:00 AM to 6:00 PM)",
    },
    {
      name: "fridayHours",
      title: "Friday Hours",
      type: "string",
      description: "Friday working hours (e.g. 2:00 PM to 6:00 PM)",
    },
  ],
  preview: {
    select: {
      title: "title",
    },
    prepare(selection) {
      const { title } = selection;

      return {
        title: "Contact Form",
        subtitle: `${title}`,
        // imageUrl: 'https://twemoji.maxcdn.com/v/latest/72x72/1f5bc.png',
      };
    },
  },
});
