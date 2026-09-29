# 06 — Build, deploy and performance

## The base path

`vite.config.ts`:

```ts
const base = process.env.VITE_BASE || '/'
```

The site is a root-level site at `/` in development and on any real domain. The
one deployment that cannot use `/` is a GitHub Pages **project** site, served
from `https://<user>.github.io/<repo>/`, where every emitted URL must carry the
repo name or the page loads blank.

That is a property of the host, not of the code, so it arrives as an environment
variable and the workflow sets it:

```bash
VITE_BASE=/saasproperties-new/ npm run build   # GitHub Pages project site
npm run build                                  # any root-level host
```

Nothing else in the codebase names a base path. Components read
`import.meta.env.BASE_URL` through `asset()`, and Vite rewrites the
root-relative URLs in `index.html` — which is why those are written `/favicon.ico`
and not `./favicon.ico`. A relative path resolves against the current URL, which
is a different directory on a deep link than at the root.

On Git Bash for Windows, prefix with `MSYS_NO_PATHCONV=1` or the shell rewrites
`/saasproperties-new/` into a Windows path.

## Deep links on GitHub Pages

Pages is a static host with no rewrite rule. Asked for
`/properties/abu-dhabi/reem-eleven/` it looks for a file at that path; finding
none it serves `404.html`.

The `staticRoutes()` plugin in `vite.config.ts` handles this at `closeBundle`:

- copies `index.html` to **`404.html`** as the catch-all, and
- writes a **real `index.html` per route**, so a deep link returns a genuine
  **200** rather than a 404 that happens to render. A 404 status means crawlers
  will not index the page and monitors read the site as broken.

It imports `ROUTES` from `'./src/lib/routes.js'` — the `.js` extension is
required under nodenext resolution — and iterates
`Object.values(ROUTES) as string[]`, so adding a route cannot silently forget
this step.

`public/_redirects` exists for Netlify-style hosts. **GitHub Pages ignores it.**

The dev server needs none of this — it falls back to `index.html` on its own,
which is why deep links have always worked locally and only ever broke deployed.

## CI

`.github/workflows/deploy-pages.yml` — on push to `main` and on manual dispatch:

1. `npm ci`
2. `actions/configure-pages@v5` (`enablement: true`), whose `base_path` output is
   the base: `""` for a repository named `saasprop.github.io` (served at the
   root), `"/<repo>"` otherwise
3. `npm run build` with `VITE_BASE=${base_path}/`
4. `upload-pages-artifact` → `deploy-pages`

Concurrency group `pages`, `cancel-in-progress: false`, so an in-flight deploy
finishes rather than being cancelled mid-publish.

**The repo name decides the URL, and the build follows it automatically.** The
site is meant to live at https://saasprop.github.io/, which requires the
repository to be named `saasprop.github.io`. `src/main.tsx` strips a leading
`/saasproperties-new` so links from the old project-site URL still resolve.

## Build configuration

```ts
build: {
  target: 'es2020',        // the real target browsers; transpiling lower only adds bytes
  assetsInlineLimit: 1024, // Vite's 4 kB default inlined most of the country flags
                           // as base64 into the render-blocking bundle
  rollupOptions: { output: { manualChunks: /* react, gsap — see 02 */ } },
}
```

## First paint

`index.html` carries three deliberate optimisations. Do not undo them:

1. **An inline `#boot` first frame** — a tiny `<style>` and a spinner inside
   `#root`. Without it nothing can paint until React, Motion and GSAP have
   downloaded, parsed and run, which was four seconds of blank screen on a
   throttled phone. `createRoot()` clears the container on mount, so the handoff
   needs no cleanup.
2. **`<link rel="preload" as="image" href="/Seamont.webp" fetchpriority="high">`**
   — the home hero's plate is the LCP element but is rendered by React, so
   without this the fetch starts only after the bundle runs. One document serves
   both routes, so only one hero can have the head start; `/` is the likelier
   entry point.
3. **Non-blocking fonts** — `media="print"` flipped to `all` on load, with a
   `<noscript>` copy.

There is also a **Tawk.to** chat widget script at the end of `<body>`. It is
third-party and blocked by CORS on `localhost`, so console errors mentioning
`embed.tawk.to` during local verification are expected and are not a regression.

## Performance budget

Last measured on the production build:

| | Mobile | Desktop |
| --- | --- | --- |
| FCP | 1324 ms | 44 ms |
| LCP | 3228 ms | 592 ms |
| Transferred | 821 kB | — |
| CSS | 51 kB | |

These came down from FCP 6488 ms / LCP 11060 ms / 1866 kB and 473 kB of CSS. The
causes were measured, not guessed: 399 kB of inlined flag SVGs, an unused
dependency, a 1.3 MB icon module imported for six glyphs, a loader whose clock
started only after download, and — the one that mattered most — **script
download, not execution**, bounding LCP.

Treat these as the budget. If a change adds weight, measure it.

**Known regression risk:** the Reem Eleven hero streams `public/ReemEleven.mp4`,
which is still the un-encoded **28.5 MB** master. See `07-state-and-backlog.md`.

## Verification routine

```bash
npx tsc -b --force        # typecheck
npx oxlint src            # lint
npm run build             # build
npx vite preview --port 4173 --strictPort
```

Then drive the preview with Playwright (Chromium is installed at
`~/AppData/Local/ms-playwright/`). Worth checking on any visual change:

- Console errors and `pageerror` (filter out `tawk.to`)
- Responses ≥ 400
- `document.documentElement.scrollWidth === innerWidth` at 390px — no horizontal
  overflow
- Section heights at 1280×720
- Reveal state: `visibility`, `clip-path` and `opacity` settled after scrolling
  through
- Images: `naturalWidth > 0` (lazy ones off-screen or in a closed menu will read
  as incomplete — that is expected, not a break)
