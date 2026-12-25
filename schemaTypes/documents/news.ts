import { defineField, defineType } from "sanity";

export default defineType({
  type: "document",
  name: "news",
  title: "News",
  fields: [
    defineField({
      name: "newsTitle",
      title: "News Title",
      type: "string",
      validation: (Rule) => Rule.required().min(1).max(100),
    }),
    defineField({
      name: "newsDescription",
      title: "News Description",
      type: "text",
      description:
        "This description will show in the carousel card in the latest news section in home page",
      validation: (Rule) => Rule.required().min(10).max(1000),
    }),
    defineField({
      name: "author",
      title: "Author",
      type: "string",
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: "authorImage",
      title: "Author Image",
      type: "imageWithAlt",
      validation: (Rule) => Rule.required(),
      description:
        "Logo of the author (will be shown in the carousel card in the latest news section in home page)",
    }),
    defineField({
      name: "externalLink",
      title: "External Link",
      type: "url",
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: "releaseDate",
      title: "Release Date",
      type: "date",
      options: {
        dateFormat: "DD MMMM, YYYY",
      },
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: "newsImage",
      title: "News Image",
      type: "imageWithAlt",
      options: { hotspot: true },
      validation: (Rule) => Rule.required(),
    }),
  ],
  preview: {
    select: {
      title: "newsTitle",
      media: "newsImage",
      author: "author",
      releaseDate: "releaseDate",
    },
    prepare(selection) {
      const { title, media, author, releaseDate } = selection;
      let formattedDate = "";
      if (releaseDate) {
        const dateObj = new Date(releaseDate);
        const day = String(dateObj.getDate()).padStart(2, "0");
        const month = String(dateObj.getMonth() + 1).padStart(2, "0");
        const year = dateObj.getFullYear();
        formattedDate = `${day}/${month}/${year}`;
      }
      return {
        title,
        media,
        subtitle: formattedDate ? `${author}, ${formattedDate}` : "",
      };
    },
  },
});
