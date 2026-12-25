import { defineField, defineType } from "sanity";
import { SITE_CONTACT } from "../../src/lib/home-copy";

/**
 * The new site's own settings (saasproperties-new): the sales line its Call
 * and WhatsApp buttons use. A document of its own rather than fields on the
 * live site's Site Settings, which the live site's Studio would flag as
 * unknown (and offer to delete).
 *
 * Prefilled with the current number; the site falls back to it until this is
 * published, and for a field left empty.
 */

const NUMBER = /^\+?[\d\s().-]{5,}$/;

export default defineType({
  type: "document",
  name: "newSiteSettings",
  title: "Site Settings (new site)",
  fields: [
    defineField({
      name: "phoneDisplay",
      title: "Phone number, as shown",
      type: "string",
      description:
        'How the number reads on the property pages\' "Call" button, e.g. "800 27". The footer\'s "Call" link is edited in Settings → Footer, and changes the live site too.',
    }),
    defineField({
      name: "phoneNumber",
      title: "Phone number, to call",
      type: "string",
      description: 'With the country code, e.g. "+971 800 27". What the "Call" button dials.',
      validation: (rule) =>
        rule.custom((value) =>
          !value || (NUMBER.test(value) && value.replace(/\D/g, "").length >= 5)
            ? true
            : "A phone number with its country code, e.g. +971 800 27",
        ),
    }),
    defineField({
      name: "whatsappNumber",
      title: "WhatsApp number",
      type: "string",
      description:
        "With the country code. The WhatsApp buttons, on the property pages and floating on the home page. Leave empty to use the phone number.",
      validation: (rule) =>
        rule.custom((value) =>
          !value || (NUMBER.test(value) && value.replace(/\D/g, "").length >= 5)
            ? true
            : "A phone number with its country code, e.g. +971 50 123 4567",
        ),
    }),
  ],
  initialValue: {
    phoneDisplay: SITE_CONTACT.phoneDisplay,
    phoneNumber: SITE_CONTACT.phoneNumber,
  },
  preview: {
    prepare: () => ({ title: "Site Settings", subtitle: "New site" }),
  },
});
