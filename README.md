# SAAS Properties — Preview Site

Static marketing preview for a luxury real estate developer. Dark editorial theme,
scroll-scrubbed cinematic video, GSAP parallax.

Built to the spec in [prompt.md](prompt.md).

## Stack

Vite · React 19 · TypeScript (strict) · Tailwind CSS · GSAP · Framer Motion · hls.js · React Router

## Local development

```bash
npm install
npm run dev      # http://localhost:5173/
npm run build    # tsc -b && vite build  → dist/
npm run preview  # serve the production build
npm run lint     # oxlint
```

The site is built for the root (`/`). The only exception is a GitHub Pages
project site, which the deploy workflow handles on its own — see below.

## Deployment

Pushing to `main` triggers
[.github/workflows/deploy-pages.yml](.github/workflows/deploy-pages.yml), which
builds and publishes `dist/` to GitHub Pages.

One-time setup: **Settings → Pages → Source = GitHub Actions**.

**Where it is served depends on the repository's name**, and nothing in the code
has to change for either:

- Named `saasprop.github.io` → served at **https://saasprop.github.io/**. This is
  what the site is built for.
- Named anything else, e.g. `saasproperties-new` → served at
  `https://saasprop.github.io/<repo>/`.

The workflow asks Pages for the base path on every build, so renaming the
repository and re-running the workflow is the whole move. Old links under
`/saasproperties-new/` keep working after it: the app drops that prefix (see
`src/main.tsx`).

### Going live on saasproperties.com

The site is meant to replace saasproperties.com, keeping its addresses (less
the `/en` prefix). One build variable decides whether a build is the real site:

| Variable | Production | Anything else |
| --- | --- | --- |
| `VITE_SITE_URL` | `https://saasproperties.com` | unset |
| Each page's `robots` meta | `index, follow` | `noindex, nofollow` |
| Canonical URL, `og:url` | yes | no |
| `robots.txt` | the live site's rules (AI training crawlers blocked), plus the sitemap | `Disallow: /` |
| `sitemap.xml` | written | not written |
| Google Tag Manager, Snap Pixel | loaded | not loaded |

So a preview can never be indexed or count in analytics. In the GitHub Pages
workflow it comes from the repository variable `SITE_URL`; leave that unset
there unless Pages is serving the real domain.

GTM (`GTM-59R4LNW8`) and the Snap Pixel are the live site's, loaded the same
way: on the first interaction or when the browser is idle. Override the IDs
with `VITE_GTM_ID` and `VITE_SNAP_PIXEL_ID`. Each move between pages sends a
`virtual_page_view` event to the dataLayer (and a Snap `PAGE_VIEW`), since it is
not a page load. **GTM needs a trigger on that event** (or a History Change
trigger) to pass it on to GA4. A lead Salesforce accepts sends `generate_lead`,
as on the live site.

Every page's HTML is written at build time with its own title, description,
sharing image and structured data, taken from Sanity
([build/seo.ts](build/seo.ts)), so link previews and crawlers that run no
JavaScript see the right page.

**Old addresses.** Every live URL starts with `/en/`.
[public/_redirects](public/_redirects) sends each to its address here with a
301, including the old `/properties/city/<city>/property/<slug>` pattern and the
per-emirate listings (`/en/properties/dubai` opens Our Projects filtered to
Dubai). GitHub Pages ignores that file, so the app does the same mapping when it
loads (`legacyPathFor` in [src/lib/routes.ts](src/lib/routes.ts)), but only a
host that reads `_redirects` (Cloudflare Pages, Netlify) returns a real 301,
which is what search engines need to carry the old pages' ranking across.
[public/_headers](public/_headers) adds basic security headers on those hosts.

## Form submissions (Salesforce)

Every lead form (Register Your Interest, Contact Us, and the brochure and
floor-plan downloads) posts to **`/api/salesforce`**,
[functions/api/salesforce.ts](functions/api/salesforce.ts). That endpoint is a
port of the live site's (saasproperties-astro, `src/pages/api/salesforce.ts`).
It runs the same steps: a Turnstile check, validation, a D1 backup row, then the
lead to Salesforce through OAuth client credentials. It records the outcome on
the backup row and sends a Facebook Conversions API event. The field names and
the JSON Salesforce receives are identical, so the CRM can't tell the two sites
apart.

What keeps Salesforce from rejecting a lead:

- **Phone.** Checked in the browser with libphonenumber, like the live site.
  It is sent as `+<code> <number>` together with the region read off the number
  itself. The server turns that region into the exact
  `Mobile_country_code__c` picklist value, e.g. `Russia (+7)`, using
  [server/lead/salesforce-country-codes.ts](server/lead/salesforce-country-codes.ts).
  That file is a copy of the live site's and the two must stay identical.
- **Nationality.** The picker shows current names (Türkiye, Côte d’Ivoire…) but
  sends the names the live site sends (Turkey, Ivory Coast…), via
  [src/components/forms/salesforce-nationality.ts](src/components/forms/salesforce-nationality.ts).
  Syria is "Syrian Arab Republic", as Salesforce has it.
- **Project.** `project_name` is derived from the property's slug exactly as
  the live site derives it from its URL ("Reem Eleven", "Saas Hills"), so leads
  are filed under the same `"<project> Interest form"` source. The home page and
  Contact Us page send none, as on the live site.

### Hosting the endpoint

GitHub Pages serves files only, so the endpoint needs **Cloudflare Pages**,
which is where the live site already runs. Connect this repository as a Pages
project with build command `npm run build` and output directory `dist`.
`functions/` deploys with it. Then set:

| Where | Name | Value |
| --- | --- | --- |
| Build variable | `VITE_LEAD_ENDPOINT` | `/api/salesforce` |
| Build variable | `VITE_TURNSTILE_SITE_KEY` | the live site's `PUBLIC_TURNSTILE_SITE_KEY` |
| Secret | `SF_TOKEN_URL`, `SF_LEAD_ENDPOINT`, `SF_CLIENT_ID`, `SF_CLIENT_SECRET` | as on the live site |
| Secret | `TURNSTILE_SECRET` | as on the live site |
| Secret (optional) | `FACEBOOK_PIXEL_ID`, `FACEBOOK_TOKEN` | as on the live site; without them the event is skipped |
| Variable (optional) | `ALLOWED_ORIGINS` | other sites allowed to post, comma-separated, e.g. `https://saasprop.github.io`; `http://localhost` allows the dev server |
| D1 binding (optional) | `DB` | the live site's leads database, so both sites back up to one table ([schema](server/lead/schema.sql)) |

Add the new hostname(s) to the Turnstile widget in the Cloudflare dashboard, or
every check fails on them.

**Without `VITE_LEAD_ENDPOINT`** (the GitHub Pages build today) the forms open
an email draft to the sales inbox instead, so nothing breaks. To make the
GitHub Pages preview submit for real, set the repository variables
`LEAD_ENDPOINT` (the Cloudflare deployment's full URL, ending
`/api/salesforce`) and `TURNSTILE_SITE_KEY`, and add the Pages origin to
`ALLOWED_ORIGINS`.

To try the whole path locally: `npm run build`, put the secrets in `.dev.vars`
(never committed), and run `npx wrangler pages dev dist`.

## Editing content

Every string, image URL and video URL lives in
[src/lib/content.ts](src/lib/content.ts). Components contain no hardcoded copy,
so text and asset changes are a one-file edit.

### Content from Sanity

Every property with a page on saasproperties.com has one here, built from the
same Sanity dataset (project `w2rp7oel`, dataset `production`), so editors keep
one Studio. A property published in the Studio gets a page on the next build;
one taken down loses its page.

- [scripts/fetch-sanity.mjs](scripts/fetch-sanity.mjs) queries every internal
  property and saves each to `src/content/sanity/<slug>.json`, plus `index.json`
  listing them. It runs before `npm run dev` and `npm run build`, or on its own
  with `npm run content`.
- The JSON is committed. If Sanity can't be reached, the saved copies are used,
  so the site still builds offline.
- [src/lib/cms/property.ts](src/lib/cms/property.ts) is the only file that knows
  Sanity's field names. [src/lib/property.ts](src/lib/property.ts) lays that
  content out on the page (`buildProperty`), and
  [src/lib/properties.ts](src/lib/properties.ts) builds every property.
- One page, [src/pages/PropertyPage.tsx](src/pages/PropertyPage.tsx), renders
  every property. Its sections read the property from context
  (`useProperty()`), and a section the property has nothing for is left out,
  along with its link in the project bar (`sectionsOf`).
- Routes are the live site's own (`/properties/<emirate>/<project>/`), read
  from `index.json`. The build writes an `index.html` for each, so deep links
  work on GitHub Pages.
- Images and files are linked from `media.saasproperties.com`, not copied.
  Images are requested as WebP at the width each slot needs.
- Content is fetched at build time, not in the browser. Sanity rejects browser
  requests from origins that aren't on its CORS list, and a build-time fetch
  also means no loading flash and nothing for search engines to miss.

**The company pages** come from the same dataset, through
[scripts/sanity-site.mjs](scripts/sanity-site.mjs), into `src/content/site/`:

- `pages.json`: About Us, the Privacy Policy, the Terms and Conditions, the
  FAQ (shown on Contact Us), and every page's SEO title, description and image.
- `media.json`: every blog post's card and every news item. Each post's body is
  `blogs/<slug>.json`, loaded only when that post is opened.
- `settings.json`: the sales-gallery map links, the community website, the logo
  download, and which projects are handed over (from the footer's list).

Rich text renders through
[src/components/rich-text/PortableText.tsx](src/components/rich-text/PortableText.tsx).
A link in it to saasproperties.com becomes a link within this site.

Where the design has a slot Sanity has no field for, a property gets a plain
section label. Reem Eleven also keeps the copy written for its page, its floor
plans and its headline figures, as overrides in `property.ts` (`LOCAL`); add an
entry there to give another property its own.

**Rebuild on publish.** Two workflows rebuild the site when content is
published: [deploy-pages.yml](.github/workflows/deploy-pages.yml) (GitHub Pages)
and [deploy-cloudflare.yml](.github/workflows/deploy-cloudflare.yml) (the test
copy at saasproperties-new.pages.dev). Both run on every push to `main`, by
hand from the Actions tab, and on a `sanity-publish` `repository_dispatch`
event. One Sanity webhook sends that event, so one publish redeploys both. A
build takes two to three minutes; a newer publish replaces a Cloudflare build
still running.

The Cloudflare workflow needs these, under Settings → Secrets and variables →
Actions. Set the secret first: the workflow is skipped, not failed, until the
variable is set.

- **Variable** `CLOUDFLARE_ACCOUNT_ID`: `9ed67daf472eeced242fd3e5119d842d`
  (Saleem's account).
- **Secret** `CLOUDFLARE_API_TOKEN`: a Cloudflare API token made in Saleem's
  account (My Profile → API Tokens → Create Token → Custom token) with one
  permission, **Account → Cloudflare Pages → Edit**, limited to that account.
  It can then change any Pages project in the account, so keep it in this
  secret only.

To have a publish in the Studio send the event:

1. Create a fine-grained GitHub token for this repository only, with
   **Contents: Read and write** permission (the dispatches API needs it; the
   token can't reach other repositories).
2. In sanity.io/manage → API → Webhooks, add a webhook:
   - URL: `https://api.github.com/repos/<owner>/<repo>/dispatches`
   - Dataset: `production`
   - Trigger on: Create, Update, Delete
   - Filter: `_type in ["properties", "amenities", "landmarks", "fileLink", "page", "blogs", "news", "siteSettings", "homePage", "projectsPage", "contactPage", "newSiteSettings"]`
   - Drafts: off (only published changes rebuild)
   - Projection: `{"event_type": "sanity-publish"}`
   - HTTP method: POST
   - HTTP headers: `Authorization: Bearer <token>` and
     `Accept: application/vnd.github+json`
3. Publish a small change and check the Actions tab: both workflows start,
   triggered by `repository_dispatch`.

### Sanity Studio

The Studio is served at **`/studio`**, as on saasproperties.com/studio. It is
the same Studio, set up the way saasproperties-astro sets it up, with the same
files in the same places. Keep them in step with that project: a change there
is copied here, not rewritten.

| File | What it is |
| :--- | :--- |
| [sanity.config.ts](sanity.config.ts) | The Studio: desk structure, Media and Table plugins, inline SVG input, theme and layout, and Tinloof's `pages()` for visual editing (below). On the live site `pages()` is still commented out. |
| [sanity.cli.ts](sanity.cli.ts), [sanity.env.ts](sanity.env.ts) | Project `w2rp7oel`, dataset `production`, for the CLI and the Studio. |
| [schemaTypes/](schemaTypes/) | Document types (`documents/`: properties, page, blogs, news, amenities, landmarks, settings…) and the objects and page sections they use (`schemas/`). `definePathname` comes from `@tinloof/sanity-studio`. All as on the live site except `homePage`, `projectsPage`, `contactPage` and `newSiteSettings`, which only this site has (see Visual editing below). |
| [src/sanity/](src/sanity/) | Desk structure and its icons, the logo, the light theme, the layout's finishing styles, and `types.ts` (from typegen). |
| [src/utils/jsonLd.ts](src/utils/jsonLd.ts) | Checks the JSON-LD editors paste into a blog post (used by the blogs schema). |
| [schema.json](schema.json), [sanity-typegen.json](sanity-typegen.json) | The extracted schema and the typegen settings. |

What this project adds, because Astro's `@sanity/astro` integration did it
there:

- [studio/index.html](studio/index.html) and
  [src/sanity/studio-entry.tsx](src/sanity/studio-entry.tsx) mount the Studio
  as a page of its own, so the site's styles don't reach it and its code
  (several MB) never loads on the site. The base path (`/studio`) is set there,
  not in `sanity.config.ts`.
- `vite.config.ts` builds it as a second page, sends every `/studio/...` path to
  it in `npm run dev` and `npm run preview` (`studioPage`), and pre-bundles the
  same dependencies the integration does. Deployed, `public/_redirects` does the
  same. GitHub Pages has no rewrites: `/studio/` opens there, but reloading a
  deeper Studio path does not.
- [tsconfig.studio.json](tsconfig.studio.json) type-checks these files with the
  Astro project's rules rather than the site's stricter ones, and
  `.oxlintrc.json` relaxes two rules for `schemaTypes/`, so the files can stay
  exactly as they are there.
- The Studio page is `noindex`, `robots.txt` disallows `/studio/`, and the
  analytics tags are never added to it.

Commands, as in saasproperties-astro: `npm run schema` (extract the schema to
`schema.json`), `npm run typegen` (types into `src/sanity/types.ts`),
`npm run gen` (both), and `npm run sanity -- <command>` for anything else.

**Visual editing (the Pages tab).** Tinloof's `pages()` plugin wraps Sanity's
Presentation tool: a **Pages** tab with a navigator of every page and property,
and the site beside it in a frame.

- In the frame, **the pages are live**: they show unsaved and unpublished
  edits as they are typed, and clicking a piece of text opens its field. That
  covers the property pages, About Us, the Privacy Policy and the Terms, the
  Contact Us FAQ, Media (listing and news), every blog post (including a new one
  not built yet), each page's hero photograph, the footer on every page, and
  the Home and Our Projects pages (below), and the Contact page's details.
- **Contact details** (the Get in touch block's phone, email and hours, and
  both sales galleries' name, address, phone, email, hours and maps) come from
  the live site's own *Contact Us* page in Sanity, its "Contact Form" and
  "Contact Locations" sections, as the FAQ does. They are shared on purpose: an
  edit there changes saasproperties.com too, so the two sites cannot disagree
  about a number or an opening hour. Hours are read from text such as
  "9:00 AM | 6:00 PM" or "9:00 AM to 6:00 PM". The FAQ's own answers about
  where the galleries are and when they open are said again from these details
  once they change. The page's own copy (hero, section headings, the form's
  wording) is the new site's *Contact Page* document, under **New Site**, like
  Home and Projects below.
- **Home, Our Projects and Contact Us** are edited under **New Site** in the
  Studio: a *Home Page* document (hero, introduction and figures, and the
  portfolio, which also feeds the Our Projects grid and the menu's Projects
  panel), a *Projects Page* document (its hero and grid labels) and a *Contact
  Page* document (its hero, the form's wording, and the Locations and FAQ
  headings), plus a *Site Settings* document for the sales line, 800 27: the
  number the property pages' Call button shows and dials, and the number the
  WhatsApp buttons open (the phone number unless set). The footer's "Call 800
  27" is a footer link, edited in the live site's Settings → Footer. They are documents of
  their own, not `page`s, because the live Astro site renders every section of
  its own "/" page and fails on a section type it does not know; the live site
  never reads these two, so publishing them changes only this site. Each is a
  single document (no "create", "duplicate" or "delete"), prefilled with the
  current copy from [src/lib/home-copy.ts](src/lib/home-copy.ts). Until one is
  published, and for any field left empty, the site shows that copy, with the
  photographs and film in `public/` (a portfolio item keeps its built-in cover,
  by its key, until a photograph is uploaded). Each document's editor links to
  the pages it appears on. Schema:
  [schemaTypes/documents/homePage.ts](schemaTypes/documents/homePage.ts),
  [projectsPage.ts](schemaTypes/documents/projectsPage.ts),
  [contactPage.ts](schemaTypes/documents/contactPage.ts),
  [newSiteSettings.ts](schemaTypes/documents/newSiteSettings.ts).
- How: inside the Pages tab the Studio runs each query with the editor's own
  login and sends the drafts into the frame (Sanity's "live mode"), so no read
  token is ever put in the browser. The frame runs the build's own queries and
  shapes the results with the same code as the saved snapshots: property pages
  through [src/lib/cms/property-query.mjs](src/lib/cms/property-query.mjs)
  (shared with `scripts/fetch-sanity.mjs`), everything else through
  [src/lib/cms/site-query.mjs](src/lib/cms/site-query.mjs) (shared with
  `scripts/sanity-site.mjs`).
- Site content reaches pages through a context,
  [src/lib/site-data.ts](src/lib/site-data.ts): the saved snapshot normally,
  the live drafts in the frame. Read it with the hooks (`useAboutPage`,
  `useLegalPage`, `useMediaViews`, `useMediaPage`, `usePost`, `useBlogCard`,
  `useRelated`, `useFaqItems`, `useFooter`, `useCompany`, `usePortfolio`,
  `useProjectsPage`, `useContactPage`, `useContactDetails`, `useGalleries`,
  `usePhoneLine`), not by importing the JSON, or the page will not update in
  the Pages tab.
- The site's side is [src/preview/Preview.tsx](src/preview/Preview.tsx),
  loaded only when the site is in a frame ([src/lib/live.ts](src/lib/live.ts));
  visitors download none of it, and analytics never load in a frame.
- Live text carries invisible markers that link it to its field
  ([src/lib/stega.ts](src/lib/stega.ts)). Code that splits or trims text takes
  them off first and puts them back on the end, and text an intro animation
  splits into letters renders through
  [src/components/Marked.tsx](src/components/Marked.tsx) with
  `ignore: "[data-stega]"` on the SplitText. Elements SplitText rebuilds are
  keyed by their text, so a live edit replaces them rather than React patching
  them. Some fields carry stray invisible characters, or an old marker pasted
  from a preview; the build drops them, and in the frame `clean()` keeps only
  the client's own marker at the end of each string.
- The frame shows this same site unless `SANITY_STUDIO_PREVIEW_URL` is set (for
  a Studio that should preview another deployment). `public/_headers` only lets
  the site be framed by its own origin, so a different preview URL needs that
  header relaxed for the Studio's origin.
- `@sanity/react-loader` (1.x) and `@sanity/visual-editing` (2.x) are held to
  the versions that speak `sanity` 3's protocol; their next majors need
  `sanity` 4.

**CORS.** The Studio signs editors in from the browser, so its address must be
a CORS origin on the Sanity project, with credentials allowed (sanity.io/manage
→ API → CORS origins). `https://saasproperties.com` and `http://localhost:4321`
are already there; `http://localhost:5173` (this dev server) and any preview
domain need adding.

### Placeholder assets

Entries marked `TODO(asset)` in `content.ts` are stand-ins and should be replaced:

| Constant | Needs |
| --- | --- |
| `SCRUB_VIDEO.desktop` | Scrub-encoded MP4, 1920×1080 |
| `SCRUB_VIDEO.mobile` | Same footage at 1080×1920 with letterbox bars (the current placeholder is landscape) |
| `HERO_VIDEO.hls` / `.mp4Desktop` / `.mp4Mobile` | Mux HLS manifest + MP4 renditions |
| `KUULA_TOUR.shareUrl` / `.embedUrl` | The SAAS Kuula post or collection |
| `PROJECTS` / `JOURNAL` / `EXPLORATIONS` images | Real photography (currently Unsplash) |

Scroll-scrub video must be encoded for seeking, or the playhead will stutter:

```bash
ffmpeg -i input.mov -c:v libx264 -profile:v high -g 25 -keyint_min 25 \
  -sc_threshold 0 -vf scale=1920:1080 -an -movflags +faststart out.mp4
```

For the mobile variant, letterbox to portrait with the same settings:

```bash
-vf "scale=1080:-2,pad=1080:1920:(ow-iw)/2:(oh-ih)/2:black"
```

## Architecture notes

- **Motion libraries are kept apart by purpose.** GSAP owns ScrollTrigger
  scrubs and parallax; Framer Motion owns `AnimatePresence` and `whileInView`
  reveals. No component uses both — `Explorations` (GSAP) and `Lightbox`
  (Framer Motion) are split for exactly this reason.
- **Colours are HSL variables** in [src/index.css](src/index.css), mapped to
  Tailwind tokens (`bg`, `surface`, `text`, `muted`, `stroke`, `accent`) in
  [tailwind.config.js](tailwind.config.js). Don't use arbitrary values for
  brand colours.
- **The scroll-scrub video never plays.** Scroll position sets `currentTime`,
  eased toward the target at 0.08 per frame, skipping frames while a seek is
  already in flight.
- **Reduced motion is respected** throughout — GSAP effects bail out and the
  fade between pages is shortened.
- **No preloader.** Each page fades in from black, and following a link fades
  out to black and back in on the next page
  ([src/lib/page-transition.ts](src/lib/page-transition.ts), with the dark sheet
  styled inline in `index.html`). With the site's motion switch off, pages
  change without a fade.
