import { defineField, defineType } from "sanity";

export default defineType({
  name: "section.contactLocations",
  title: "Contact Locations",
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
    {
      name: "abuDhabi",
      title: "Abu Dhabi",
      type: "object",
      options: { columns: 1 },
      fieldset: "abuDhabiTab",
      fields: [
        defineField({
          name: "cardTitle",
          title: "Abu Dhabi Card Title",
          type: "string",
        }),
        defineField({
          name: "cardUrl",
          title: "Abu Dhabi Card URL",
          type: "url",
        }),
        defineField({
          name: "address",
          title: "Abu Dhabi Address",
          type: "text",
        }),
        defineField({
          name: "phone",
          title: "Abu Dhabi Phone",
          type: "string",
          validation: (Rule) =>
            Rule.regex(/^\+?[0-9\-]+$/).error("Phone must be numbers, +, or -"),
        }),
        defineField({
          name: "email",
          title: "Abu Dhabi Email",
          type: "string",
          validation: (Rule) => Rule.email().error("Must be a valid email"),
        }),
        defineField({
          name: "workingDays",
          title: "Working Days",
          type: "string",
          description: "From which day to which day (e.g. Monday to Thursday)",
        }),
        defineField({
          name: "workingHours",
          title: "Working Hours",
          type: "string",
          description: "From what time to what time (e.g. 9:00 AM to 6:00 PM)",
        }),
        defineField({
          name: "fridayHours",
          title: "Friday Hours",
          type: "string",
          description: "Friday working hours (e.g. 2:00 PM to 6:00 PM)",
        }),
        defineField({
          name: "mapType",
          title: "Map Display Type",
          type: "string",
          options: {
            list: [
              { title: "Google Map URL", value: "url" },
              { title: "Image", value: "image" },
            ],
            layout: "radio",
          },
          initialValue: "url",
          validation: (Rule) => Rule.required(),
          description:
            "Choose how to display the map: as a Google Map url or as an image.",
        }),
        defineField({
          name: "googlemapurl",
          title: "Google Map URL",
          description:
            "URL to the Google Map location of the property. This will be used to embed the map.",
          type: "url",
          hidden: ({ parent }) => parent?.mapType !== "url",
        }),
        defineField({
          name: "mapImage",
          title: "Property Map Image",
          type: "imageWithAlt",
          description: "Image of the property location on the map.",
          options: {
            hotspot: true,
          },
          hidden: ({ parent }) => parent?.mapType !== "image",
        }),
      ],
    },
    {
      name: "dubai",
      title: "Dubai",
      type: "object",
      options: { columns: 1 },
      fieldset: "dubaiTab",
      fields: [
        defineField({
          name: "cardTitle",
          title: "Dubai Card Title",
          type: "string",
        }),
        defineField({
          name: "cardUrl",
          title: "Dubai Card URL",
          type: "url",
        }),
        defineField({
          name: "address",
          title: "Dubai Address",
          type: "text",
        }),
        defineField({
          name: "phone",
          title: "Dubai Phone",
          type: "string",
          validation: (Rule) =>
            Rule.regex(/^\+?[0-9\-]+$/).error("Phone must be numbers, +, or -"),
        }),
        defineField({
          name: "email",
          title: "Dubai Email",
          type: "string",
          validation: (Rule) => Rule.email().error("Must be a valid email"),
        }),
        defineField({
          name: "workingDays",
          title: "Working Days",
          type: "string",
          description: "From which day to which day (e.g. Monday to Thursday)",
        }),
        defineField({
          name: "workingHours",
          title: "Working Hours",
          type: "string",
          description: "From what time to what time (e.g. 9:00 AM to 6:00 PM)",
        }),
        defineField({
          name: "fridayHours",
          title: "Friday Hours",
          type: "string",
          description: "Friday working hours (e.g. 2:00 PM to 6:00 PM)",
        }),
        defineField({
          name: "mapType",
          title: "Map Display Type",
          type: "string",
          options: {
            list: [
              { title: "Google Map URL", value: "url" },
              { title: "Image", value: "image" },
            ],
            layout: "radio",
          },
          initialValue: "url",
          validation: (Rule) => Rule.required(),
          description:
            "Choose how to display the map: as a Google Map url or as an image.",
        }),
        defineField({
          name: "googlemapurl",
          title: "Google Map URL",
          description:
            "URL to the Google Map location of the property. This will be used to embed the map.",
          type: "url",
          hidden: ({ parent }) => parent?.mapType !== "url",
        }),
        defineField({
          name: "mapImage",
          title: "Property Map Image",
          type: "imageWithAlt",
          description: "Image of the property location on the map.",
          options: {
            hotspot: true,
          },
          hidden: ({ parent }) => parent?.mapType !== "image",
        }),
      ],
    },
  ],
  fieldsets: [
    { name: "abuDhabiTab", title: "Abu Dhabi", options: { columns: 1 } },
    { name: "dubaiTab", title: "Dubai", options: { columns: 1 } },
  ],
  preview: {
    select: {
      title: "title",
      eyebrow: "eyebrow",
    },
    prepare(selection) {
      const { title, eyebrow } = selection;
      return {
        title: eyebrow || "Contact Locations",
        subtitle: title || "",
      };
    },
  },
});
