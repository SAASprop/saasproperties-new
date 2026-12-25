import type { StructureBuilder } from "sanity/structure";
import {
  AmenitiesIcon,
  BlogsIcon,
  HomeIcon,
  LocationsIcon,
  NewsIcon,
  PageIcon,
  SettingsIcon,
} from "./structureSVGs";

/**
 * The new site's own pages: one document each, edited in place (no list, no
 * second copy). Kept apart from "Website Pages", which the live site renders.
 */
export const SINGLETONS = [
  { type: "homePage", title: "Home Page" },
  { type: "projectsPage", title: "Projects Page" },
  { type: "contactPage", title: "Contact Page" },
  { type: "newSiteSettings", title: "Site Settings" },
] as const;

export const structure = (S: StructureBuilder) =>
  S.list()
    .title("Content")
    .items([
      S.listItem()
        .title("New Site")
        .icon(PageIcon)
        .child(
          S.list()
            .title("New Site")
            .items(
              SINGLETONS.map(({ type, title }) =>
                S.listItem()
                  .title(title)
                  .id(type)
                  .child(S.document().schemaType(type).documentId(type).title(title)),
              ),
            ),
        ),

      // Properties Management - Core Business Focus
      S.listItem()
        .title("Properties")
        .icon(HomeIcon)
        .child(
          S.documentTypeList("properties")
            .title("Properties")
            .filter('_type == "properties"')
            .defaultOrdering([{ field: "title", direction: "asc" }]),
        ),

      // Construction Updates Management - Critical for Development
      // S.listItem()
      //     .title('Construction Updates')
      //     .icon(() => '🏗️')
      //     .child(
      //         S.documentTypeList('constructionUpdates')
      //             .title('Construction Updates')
      //             .filter('_type == "constructionUpdates"')
      //             .defaultOrdering([{ field: 'name', direction: 'asc' }])
      //     ),

      // Website Pages - Site Structure
      S.listItem()
        .title("Website Pages")
        .icon(PageIcon)
        .child(
          S.documentTypeList("page")
            .title("Website Pages")
            .filter('_type == "page"')
            .defaultOrdering([{ field: "title", direction: "asc" }]),
        ),

      // News Management - Marketing & Communication
      S.listItem()
        .title("News")
        .icon(NewsIcon)
        .child(
          S.documentTypeList("news")
            .title("News")
            .filter('_type == "news"')
            .defaultOrdering([{ field: "author", direction: "asc" }]),
        ),

      // Blogs Management - Content Marketing
      S.listItem()
        .title("Blogs")
        .icon(BlogsIcon)
        .child(
          S.documentTypeList("blogs")
            .title("Blogs")
            .filter('_type == "blogs"')
            .defaultOrdering([{ field: "releaseDate", direction: "desc" }]),
        ),

      // Amenities Management - Reference Data
      S.listItem()
        .title("Amenities")
        .icon(AmenitiesIcon)
        .child(
          S.documentTypeList("amenities")
            .title("Amenities")
            .filter('_type == "amenities"')
            .defaultOrdering([{ field: "name", direction: "asc" }]),
        ),

      // Landmarks Management - Location Reference
      S.listItem()
        .title("Landmarks")
        .icon(LocationsIcon)
        .child(
          S.documentTypeList("landmarks")
            .title("Landmarks")
            .filter('_type == "landmarks"')
            .defaultOrdering([{ field: "name", direction: "asc" }]),
        ),

      // Divider
      S.divider(),

      // Site Settings (Singleton)
      S.listItem()
        .title("Settings")
        .icon(SettingsIcon)
        .child(
          S.document()
            .schemaType("siteSettings")
            .documentId("siteSettings")
            .title("Site Settings"),
        ),

      // All other document types (excluding the ones we've explicitly handled)
      ...S.documentTypeListItems().filter(
        (listItem) =>
          ![
            "page",
            "properties",
            "amenities",
            "blogs",
            "constructionUpdates",
            "landmarks",
            "news",
            "siteSettings",
            "media.tag",
            ...SINGLETONS.map(({ type }) => type),
          ].includes(listItem.getId()!),
      ),
    ]);
