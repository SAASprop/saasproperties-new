/**
 * Schema code (JSON-LD) that editors paste into the CMS, as the SEO agency
 * writes it: with or without the surrounding <script> tags. Used by the
 * Studio to validate the field and by the page to print it.
 */

export type JsonLdResult =
  | { ok: true; json: unknown }
  | { ok: false; error: string };

/** Removes an optional <script type="application/ld+json"> wrapper. */
function stripScriptTags(raw: string): string {
  return raw
    .trim()
    .replace(/^<script\b[^>]*>/i, "")
    .replace(/<\/script>\s*$/i, "")
    .trim();
}

/** Parses pasted schema code, explaining the most likely mistakes. */
export function parseJsonLd(raw: string | undefined | null): JsonLdResult {
  const code = stripScriptTags(raw ?? "");
  if (!code) return { ok: false, error: "The schema code is empty" };

  if (/[“”]/.test(code)) {
    return {
      ok: false,
      error:
        'The code contains curly quotes (“ ”), usually from Word or Google Docs. Use straight quotes (") instead.',
    };
  }

  try {
    const json = JSON.parse(code);
    if (typeof json !== "object" || json === null) {
      return { ok: false, error: "The schema code must be a JSON object" };
    }
    return { ok: true, json };
  } catch (e) {
    return {
      ok: false,
      error: `The schema code is not valid JSON: ${(e as Error).message}`,
    };
  }
}

/**
 * The JSON to put inside <script type="application/ld+json">, or null when
 * the code does not parse. "<" is escaped so text such as "</script>" inside
 * the JSON cannot end the script tag early.
 */
export function jsonLdScriptContent(
  raw: string | undefined | null,
): string | null {
  const result = parseJsonLd(raw);
  if (!result.ok) return null;
  return JSON.stringify(result.json).replace(/</g, "\\u003c");
}

/**
 * Blog URLs in the code that do not match the blog's own slug, e.g. a URL
 * broken by copying it out of a PDF ("...buyerchecklist/").
 */
export function mismatchedBlogUrls(json: unknown, slug: string): string[] {
  const expected = `/en/media/blogs/${slug.replace(/^\/+|\/+$/g, "")}/`;
  const urls = JSON.stringify(json).match(
    /https?:\/\/(?:www\.)?saasproperties\.com\/en\/media\/blogs\/[^"#?\s]+/gi,
  );
  if (!urls) return [];
  return [
    ...new Set(
      urls.filter((url) => {
        const path = new URL(url).pathname;
        const normalised = path.endsWith("/") ? path : `${path}/`;
        // The Blogs listing page itself (e.g. in a breadcrumb) is fine.
        return normalised !== "/en/media/blogs/" && normalised !== expected;
      }),
    ),
  ];
}
