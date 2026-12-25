import { defineField, defineType } from "sanity";
import { ThListIcon } from "@sanity/icons";

/**
 * A table in rich text. The grid editor comes from @sanity/table's `table`
 * type (registered by the plugin in sanity.config.ts); this wrapper adds a
 * caption and the header-row switch.
 */
export default defineType({
  name: "contentTable",
  title: "Table",
  type: "object",
  icon: ThListIcon,
  fields: [
    defineField({
      name: "caption",
      title: "Caption",
      type: "string",
      description:
        "Optional. Shown under the table and read by screen readers.",
    }),
    defineField({
      name: "hasHeaderRow",
      title: "First row is a header",
      type: "boolean",
      initialValue: true,
    }),
    defineField({
      name: "table",
      title: "Table",
      type: "table",
      validation: (Rule) => Rule.required(),
    }),
  ],
  preview: {
    select: { caption: "caption", rows: "table.rows" },
    prepare({ caption, rows }) {
      const list = (rows ?? []) as { cells?: string[] }[];
      const firstRow = list[0]?.cells?.filter(Boolean).join(" | ");
      return {
        title: caption || firstRow || "Table",
        subtitle: `${list.length} row${list.length === 1 ? "" : "s"}`,
      };
    },
  },
});
