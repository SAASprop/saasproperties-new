// Types for site-query.mjs, which stays JavaScript so the build script can run
// it in Node as it is.
import type { BlogPost, SiteMedia, SitePages, SiteSettings } from '../site-data'

export declare const SITE_QUERY: string
export declare const slugOf: (path: string) => string
export declare function shapeSite(
  result: unknown,
  options?: { keepStega?: boolean },
): { settings: SiteSettings; pages: SitePages; blogs: BlogPost[]; media: SiteMedia }
