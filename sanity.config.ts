// import { visionTool } from '@sanity/vision'
import { pages } from "@tinloof/sanity-studio";
import { defineDocuments, defineLocations } from "sanity/presentation";
import { defineConfig } from "sanity";
import { media } from "sanity-plugin-media";
import { table } from "@sanity/table";
import { structureTool } from "sanity/structure";
import { schemaTypes } from "./schemaTypes";
import { SANITY_ENV } from "./sanity.env";
import { SINGLETONS, structure } from "./src/sanity/structure";
import { myTheme } from "./src/sanity/theme";
import { inlineSvgInput } from "@focus-reactive/sanity-plugin-inline-svg-input";
import SanityLogo from "./src/sanity/SanityLogo";
import { StudioLayout } from "./src/sanity/StudioLayout";

const SINGLE_TYPES = new Set<string>(SINGLETONS.map(({ type }) => type));

export default defineConfig({
  name: "default",
  title: "SAAS Properties",
  icon: SanityLogo,
  ...SANITY_ENV,
  plugins: [
    structureTool({
      structure,
    }),
    // this is for the visual editor (presentation in sanity)
    pages({
      // The site to show in the Pages tab. Unset, it is this site itself
      // (the Studio is served from it, at /studio). `?.` because the Sanity
      // CLI loads this file without Vite, where import.meta.env is undefined.
      previewUrl:
        import.meta.env?.SANITY_STUDIO_PREVIEW_URL ||
        import.meta.env?.BASE_URL ||
        "/",
      creatablePages: ["page"],
      // Which document a page of the site shows, so the Pages tab opens it
      // beside the page as you move around the site.
      resolve: {
        mainDocuments: defineDocuments([
          {
            route: "/properties/:city/:slug",
            filter: `_type == "properties" && pathname.current == "/properties/" + $city + "/" + $slug`,
          },
          // The new site's home and Our Projects pages have documents of
          // their own (schemaTypes/documents/homePage.ts, projectsPage.ts).
          {
            route: "/",
            filter: `_id == "homePage"`,
          },
          {
            route: "/properties",
            filter: `_id == "projectsPage"`,
          },
          {
            route: "/:slug",
            filter: `_type == "page" && pathname.current == "/" + $slug`,
          },
          {
            route: "/:section/:slug",
            filter: `_type == "page" && pathname.current == "/" + $section + "/" + $slug`,
          },
        ]),
        // The new site's own pages, which no pathname names: where each is
        // shown, so its editor links to the page and the Pages tab opens it.
        locations: {
          homePage: defineLocations({
            message: "Also the Our Projects grid and the menu's Projects panel",
            locations: [
              { title: "Home", href: "/" },
              { title: "Our Projects", href: "/properties/" },
            ],
          }),
          projectsPage: defineLocations({
            locations: [{ title: "Our Projects", href: "/properties/" }],
          }),
          contactPage: defineLocations({
            locations: [{ title: "Contact Us", href: "/contact-us/" }],
          }),
          newSiteSettings: defineLocations({
            message: "The Call and WhatsApp buttons on every property page, and the floating WhatsApp button",
            locations: [
              { title: "Home", href: "/" },
              { title: "Reem Eleven", href: "/properties/abu-dhabi/reem-eleven/" },
            ],
          }),
        },
      },
    }),
    media(),
    table(),
    // visionTool(),
    inlineSvgInput(),
  ],
  schema: {
    types: schemaTypes,
    // One Home Page and one Projects Page: never offered as a new document.
    templates: (templates) => templates.filter(({ schemaType }) => !SINGLE_TYPES.has(schemaType)),
  },
  document: {
    // Nor duplicated or deleted.
    actions: (actions, { schemaType }) =>
      SINGLE_TYPES.has(schemaType)
        ? actions.filter(({ action }) => action && ["publish", "discardChanges", "restore", "unpublish"].includes(action))
        : actions,
  },
  theme: myTheme,
  studio: {
    components: {
      layout: StudioLayout,
    },
  },
});
