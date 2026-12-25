import { defineArrayMember, defineField, defineType } from "sanity";

export default defineType({
  type: "document",
  name: "siteSettings",
  title: "Site Settings",
  groups: [
    {
      name: "seo",
      title: "SEO",
    },
    {
      name: "header",
      title: "Header",
    },
    {
      name: "footer",
      title: "Footer",
    },
  ],
  fields: [
    // SEO fields
    defineField({
      name: "siteName",
      title: "Site Name",
      type: "string",
      description: "Name of your website (used in Open Graph)",
      initialValue: "SAAS Properties",
      group: "seo",
    }),
    defineField({
      name: "favicon",
      title: "Website Favicon",
      type: "image",
      description:
        "Small icon that appears in browser tabs (.png, or .svg recommended), 32x32 icons are recommended for best compatibility",
      options: {
        accept: "image/*",
      },
      fields: [
        {
          name: "alt",
          title: "Alternative Text",
          type: "string",
        },
      ],
      group: "seo",
    }),
    defineField({
      name: "twitterHandle",
      title: "Twitter Handle",
      type: "string",
      description: "Your Twitter username (without @)",
      placeholder: "SaasProperties",
      validation: (Rule) =>
        Rule.regex(/^[A-Za-z0-9_]+$/).error(
          "Twitter handle should only contain letters, numbers, and underscores",
        ),
      group: "seo",
    }),

    // Header fields
    defineField({
      name: "headerSection",
      type: "array",
      description:
        "To modify the header urls, click the any of the columns below:",
      group: "header",
      of: [
        {
          title: "Internal Link",
          name: "headerInternalLink",
          type: "object",
          fields: [
            defineField({
              name: "headerLinkName1",
              title: "Link Name",
              type: "string",
              validation: (Rule) => Rule.required(),
            }),
            defineField({
              name: "headerLinkUrl1",
              title: "Link URL",
              type: "string",
              validation: (Rule) => Rule.required(),
            }),
          ],
          preview: {
            select: {
              title: "headerLinkName1",
            },
          },
        },
        {
          title: "External Link",
          name: "headerExternalLink",
          type: "object",
          fields: [
            defineField({
              name: "headerLinkName2",
              title: "Link Name",
              type: "string",
              validation: (Rule) => Rule.required(),
            }),
            defineField({
              name: "headerLinkUrl2",
              title: "Link URL",
              type: "url",
              validation: (Rule) => Rule.required(),
            }),
          ],
          preview: {
            select: {
              title: "headerLinkName2",
            },
          },
        },
        {
          title: "Properties List",
          name: "headerPropertiesList",
          type: "object",
          fields: [
            defineField({
              name: "isPropertiesList",
              title: "Show properties list",
              type: "boolean",
              initialValue: false,
              description:
                "Switch on to show the properties list in the header",
              validation: (Rule) => Rule.required(),
            }),
          ],
          preview: {
            prepare() {
              return {
                title: "Properties List",
              };
            },
          },
        },
      ],
    }),

    // Footer fields
    defineField({
      name: "footerSection",
      type: "array",
      description:
        "To modify the footer urls, click the any of the columns below:",
      group: "footer",
      of: [
        defineArrayMember({
          name: "footerItem",
          type: "object",
          fields: [
            defineField({
              name: "title",
              type: "string",
              validation: (Rule) => Rule.required(),
            }),
            defineField({
              name: "footerLinks",
              type: "array",
              of: [
                defineArrayMember({
                  name: "path",
                  type: "object",
                  fields: [
                    defineField({
                      name: "headerOfLinks",
                      title: "Header of Links",
                      type: "string",
                    }),
                    defineField({
                      name: "linksBelowHeader",
                      type: "array",
                      of: [
                        defineArrayMember({
                          name: "pathBelowHeader",
                          type: "object",
                          fields: [
                            defineField({
                              name: "name",
                              title: "Name of link",
                              type: "string",
                              validation: (Rule) =>
                                Rule.required().min(1).max(100),
                            }),
                            defineField({
                              name: "url",
                              title: "link",
                              type: "string",
                              validation: (Rule) =>
                                Rule.required().min(1).max(200),
                            }),
                            defineField({
                              name: "openInNewTab",
                              title: "Open in a new tab after click?",
                              description:
                                "If the link is inside the website, keep this off, else switch this on:",
                              type: "boolean",
                              initialValue: false,
                            }),
                          ],
                          preview: {
                            select: {
                              title: "name",
                              subtitle: "url",
                            },
                          },
                        }),
                      ],
                    }),
                  ],
                  preview: {
                    select: {
                      title: "headerOfLinks",
                    },
                    prepare({ title }) {
                      return {
                        title: title || "No header set",
                      };
                    },
                  },
                }),
              ],
            }),
          ],
          preview: {
            select: {
              title: "title",
            },
            prepare({ title }) {
              return {
                title: title !== "" ? title : "No header set",
              };
            },
          },
        }),
      ],
    }),

    defineField({
      name: "TermsAndConditions",
      title: "Terms and Conditions Link",
      description:
        "This link will show at the bottom of the footer, leave empty if you don't want to show it",
      group: "footer",
      type: "string",
    }),

    defineField({
      name: "PrivacyPolicy",
      title: "Privacy Policy Link",
      description:
        "This link will show at the bottom of the footer, leave empty if you don't want to show it",
      group: "footer",
      type: "string",
    }),
  ],
  preview: {
    select: {
      title: "siteName",
      media: "favicon",
    },
    prepare({ title, media }) {
      return {
        title: title || "Site Settings",
        media,
      };
    },
  },
});
