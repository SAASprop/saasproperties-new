import { defineField, defineType } from "sanity";
import React from "react";

const Amenities = defineType({
  type: "document",
  name: "amenities",
  title: "Amenities",
  fields: [
    defineField({
      name: "name",
      title: "Amenity Name",
      type: "string",
      validation: (Rule) => Rule.required().min(1).max(100),
    }),
    defineField({
      name: "iconType",
      title: "Icon Type",
      type: "string",
      options: {
        list: [
          { title: "SVG", value: "svg" },
          { title: "Image", value: "image" },
        ],
        layout: "radio",
      },
      initialValue: "svg",
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: "svgIcon",
      title: "SVG Icon",
      type: "inlineSvg",
      hidden: ({ parent }) => parent?.iconType !== "svg",
    }),
    defineField({
      name: "icon",
      title: "Icon",
      type: "image",
      options: {
        hotspot: true,
      },
      hidden: ({ parent }) => parent?.iconType !== "image",
      fields: [
        defineField({
          name: "alt",
          type: "string",
          title: "Alternative text",
          description: "Important for SEO and accessibility.",
        }),
      ],
    }),
  ],
  preview: {
    select: {
      title: "name",
      iconType: "iconType",
      svgIcon: "svgIcon",
      imageIcon: "icon.asset.url", // Select the image URL directly
    },
    prepare(selection) {
      const { title, iconType, svgIcon, imageIcon } = selection;

      // A simple React component to render the SVG from the string
      const SvgComponent = () => {
        if (!svgIcon) return null;
        return (
          <>
            <style>{`
                            .svg-white-fill svg path {
                                fill: #ffffff !important;
                            }
                        `}</style>
            <div
              className="svg-white-fill"
              style={{
                width: "2rem",
                height: "2rem",
                display: "flex",
                justifyContent: "center",
                alignItems: "center",
              }}
              dangerouslySetInnerHTML={{ __html: svgIcon }}
            />
          </>
        );
      };

      return {
        title,
        subtitle: iconType === "svg" ? "SVG Icon" : "Image Icon",
        // Conditionally return the media component or a URL
        media: iconType === "svg" ? <SvgComponent /> : imageIcon,
      };
    },
  },
});

export default Amenities;
