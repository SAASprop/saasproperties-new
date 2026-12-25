import { createClient } from "@sanity/client";

export const SANITY_ENV = {
  dataset: "production",
  projectId: "w2rp7oel",
} as const;

// Shared Sanity client instance
export const sanityClient = createClient({
  projectId: SANITY_ENV.projectId,
  dataset: SANITY_ENV.dataset,
  apiVersion: "2023-05-03",
  useCdn: true,
});
