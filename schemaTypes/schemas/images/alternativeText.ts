import { defineField } from "sanity";

export default defineField({
  name: "alternativeText",
  type: "string",
  title: "Alternative text",
  validation: (Rule) => Rule.required().error("Alternative text is required!"),
});
