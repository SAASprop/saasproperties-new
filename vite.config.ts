import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import { ALL_ROUTES, applyHead, headFor, NOT_FOUND, robots, sitemap, type Head } from './build/seo.js'

/**
 * The production address, with no trailing slash, or null for any other build.
 *
 * The one switch between "the real site" and "a copy of it": with it, pages
 * get canonical URLs, are indexable, the sitemap is written and analytics load.
 * Without it (a preview, a GitHub Pages copy) every page says noindex, robots.txt
 * shuts crawlers out, and no analytics are sent, so a staging copy can neither
 * compete with the real site in search nor pollute its numbers.
 */
const SITE_URL = process.env.VITE_SITE_URL?.replace(/\/+$/, '') || null

/**
 * Give every client-side route a real file on disk, with its own head.
 *
 * GitHub Pages is a static file host with no rewrite rule. Asked for
 * /properties/abu-dhabi/reem-eleven/ it looks for a file at that path; finding
 * none it serves 404.html, which — because that is a copy of index.html — boots
 * the app and renders the right route. That works, but the response carries a
 * 404 status, so a crawler will not index the page and any monitor will read the
 * site as broken.
 *
 * So each route also gets its own directory with an index.html in it. Pages
 * serves index.html for a directory request, which means a deep link returns a
 * genuine 200 with the correct page. 404.html stays as the catch-all for
 * anything not in the list — a mistyped URL, or an old link.
 *
 * Each copy carries that page's title, description, sharing tags and
 * structured data (build/seo.ts), so a crawler that runs no JavaScript — every
 * link preview — still sees the page it was given. sitemap.xml and robots.txt
 * are written from the same list.
 *
 * The route list is imported from the app rather than restated here, so adding a
 * route cannot silently forget this step. The dev server needs none of it: it
 * falls back to index.html on its own, which is why deep links have always
 * worked locally and only ever broke once deployed.
 */
function staticRoutes(): Plugin {
  let outDir = 'dist'
  let root = process.cwd()

  return {
    name: 'static-routes',
    apply: 'build',
    configResolved(config) {
      // Taken from the resolved config rather than assumed, so an --outDir on
      // the command line is still honoured.
      outDir = config.build.outDir
      root = config.root
    },
    closeBundle() {
      const index = join(outDir, 'index.html')
      if (!existsSync(index)) return
      const template = readFileSync(index, 'utf8')

      // The catch-all.
      writeFileSync(join(outDir, '404.html'), applyHead(template, NOT_FOUND, SITE_URL))

      // And a real file per route, every property page and blog post included.
      const heads: Head[] = []
      for (const route of ALL_ROUTES) {
        const head = headFor(route, { root, siteUrl: SITE_URL })
        if (!head) throw new Error(`static-routes: no head for ${route}`)
        heads.push(head)
        const dir = join(outDir, route.replace(/^\/+|\/+$/g, ''))
        mkdirSync(dir, { recursive: true })
        writeFileSync(join(dir, 'index.html'), applyHead(template, head, SITE_URL))
      }

      writeFileSync(join(outDir, 'robots.txt'), robots(SITE_URL))
      if (SITE_URL) writeFileSync(join(outDir, 'sitemap.xml'), sitemap(heads, SITE_URL))
    },
  }
}

/**
 * Sanity Studio at /studio, as on saasproperties.com.
 *
 * The Studio is a single-page app of its own (studio/index.html), and it routes
 * in the browser: /studio/structure/properties/... is a path inside it, not a
 * file. The dev and preview servers would hand such a path the site's
 * index.html, so this hands every /studio path that is not a file to the
 * Studio's page instead. Deployed, public/_redirects does the same.
 */
function studioPage(): Plugin {
  const rewrite = (base: string) => (req: { url?: string }, _res: unknown, next: () => void) => {
    const [path, query] = (req.url ?? '').split('?')
    const studio = `${base}studio`
    if ((path === studio || path.startsWith(`${studio}/`)) && !/\.[a-z0-9]+$/i.test(path))
      req.url = `${studio}/index.html${query ? `?${query}` : ''}`
    next()
  }
  return {
    name: 'studio-page',
    configureServer(server) {
      server.middlewares.use(rewrite(server.config.base))
    },
    configurePreviewServer(server) {
      server.middlewares.use(rewrite(server.config.base))
    },
  }
}

/**
 * Google Tag Manager and the Snap Pixel, as the live site loads them.
 *
 * Production builds only (VITE_SITE_URL set): a preview or a local run sends
 * nothing. Both load on the visitor's first interaction, or when the browser is
 * idle (at most 10 s), so neither competes with the first paint; GTM loads at
 * once in Tag Assistant's preview mode so its tags can be inspected. This is
 * the live site's own loader, carried over.
 *
 * The page is a single-page app, so a move between pages is not a page load:
 * lib/analytics sends a virtual_page_view to the dataLayer and a Snap
 * PAGE_VIEW on each one.
 */
/**
 * The home hero's poster is preloaded from index.html (see the comment there).
 * When the Home Page document in Sanity has a poster of its own, preload that
 * one instead, at the size the page asks for (lib/company), so the head start
 * is not spent on a picture the page no longer shows.
 */
function heroPoster(): Plugin {
  return {
    name: 'hero-poster',
    transformIndexHtml(html) {
      const pages = JSON.parse(readFileSync(resolve(process.cwd(), 'src/content/site/pages.json'), 'utf8'))
      const ref: unknown = pages.home?.hero?.poster
      const match = typeof ref === 'string' ? /^image-([a-zA-Z0-9]+)-(\d+x\d+)-([a-z0-9]+)$/.exec(ref) : null
      if (!match) return html
      const [, id, size, ext] = match
      const url = `https://media.saasproperties.com/images/w2rp7oel/production/${id}-${size}.${ext}?fm=webp&q=80&fit=max&w=1600`
      return html.replace('href="/home/hero/hero-poster.webp"', `href="${url}"`)
    },
  }
}

function analytics(): Plugin {
  const gtmId = process.env.VITE_GTM_ID ?? 'GTM-59R4LNW8'
  const snapId = process.env.VITE_SNAP_PIXEL_ID ?? 'fa5b5ece-5925-4bd7-b851-238be0cad593'

  return {
    name: 'analytics',
    apply: 'build',
    transformIndexHtml(_html, { path }) {
      // Never in the Studio: editors' sessions are not site traffic.
      if (!SITE_URL || path.includes('/studio/')) return []
      const loader = `(function () {
  // Not in a frame: the only page that frames the site is the Studio's Pages
  // tab, and an editor at work is not a visitor.
  try { if (window.self !== window.top) return; } catch (e) { return; }
  var loaded = false;
  var events = ["scroll", "mousemove", "touchstart", "keydown", "click"];
  function preview() {
    try {
      if (/[?&]gtm_debug=/.test(location.search)) return true;
      if (/tagassistant\\.google\\.com/.test(document.referrer)) return true;
      if (/(?:^|;\\s*)__TAG_ASSISTANT=/.test(document.cookie)) return true;
    } catch (e) {}
    return false;
  }
  function add(src) {
    var s = document.createElement("script");
    s.async = true;
    s.src = src;
    document.head.appendChild(s);
  }
  function load() {
    if (loaded) return;
    loaded = true;
    events.forEach(function (e) { removeEventListener(e, load); });
    ${gtmId ? `window.dataLayer = window.dataLayer || [];
    window.dataLayer.push({ "gtm.start": Date.now(), event: "gtm.js" });
    add("https://www.googletagmanager.com/gtm.js?id=${gtmId}");` : ''}
    ${snapId ? `add("https://sc-static.net/scevent.min.js");` : ''}
  }
  ${snapId ? `var a = (window.snaptr = function () {
    a.handleRequest ? a.handleRequest.apply(a, arguments) : a.queue.push(arguments);
  });
  a.queue = [];
  snaptr("init", "${snapId}", {});
  snaptr("track", "PAGE_VIEW");` : ''}
  if (preview()) return load();
  events.forEach(function (e) { addEventListener(e, load, { passive: true, once: true }); });
  if ("requestIdleCallback" in window) requestIdleCallback(load, { timeout: 10000 });
  else setTimeout(load, 10000);
})();`
      return [
        { tag: 'script', children: loader, injectTo: 'head' },
        ...(gtmId
          ? [
              {
                tag: 'noscript',
                injectTo: 'body-prepend' as const,
                children: `<iframe src="https://www.googletagmanager.com/ns.html?id=${gtmId}" height="0" width="0" style="display:none;visibility:hidden"></iframe>`,
              },
            ]
          : []),
      ]
    },
  }
}

/**
 * Where the site is served from.
 *
 * The site is a root-level site: it runs at `/` in development and at `/` on any
 * real domain, which is what every asset URL is now built against.
 *
 * The one deployment that cannot use `/` is a GitHub Pages *project* site, which
 * is served from `https://<user>.github.io/<repo>/` — there, every emitted URL
 * has to carry the repo name or the page loads blank. That is a property of the
 * host, not of the code, so it comes in as an environment variable. The deploy
 * workflow asks Pages for it (configure-pages' `base_path`), so a repository
 * named <owner>.github.io builds for `/` and any other for `/<repo>/` without
 * an edit here. Nothing else in the codebase names a base path: components read
 * `import.meta.env.BASE_URL` (see `asset()` in lib/property) and Vite rewrites
 * the root-relative URLs in index.html, so every case follows from this value.
 *
 *   npm run build                          # the root: saasprop.github.io, any domain
 *   VITE_BASE=/<repo>/ npm run build       # a GitHub Pages project site
 */
const base = process.env.VITE_BASE || '/'

export default defineConfig({
  base,
  plugins: [react(), studioPage(), heroPoster(), staticRoutes(), analytics()],

  // SANITY_STUDIO_* as well as VITE_*: the Studio's config reads
  // SANITY_STUDIO_PREVIEW_URL, as it does on the live site. Sanity reserves the
  // prefix for values that are safe to publish.
  envPrefix: ['VITE_', 'SANITY_STUDIO_'],

  // Pre-bundled for the Studio, as @sanity/astro does on the live site.
  optimizeDeps: {
    include: ['react-compiler-runtime', 'react-is', 'styled-components', 'lodash/startCase.js'],
  },

  build: {
    // The browsers this actually targets all support modern syntax, and
    // transpiling below that only adds bytes and helper functions to ship.
    target: 'es2020',

    // Vite's default is 4 kB, which inlined most of the country flags into the
    // JS as base64. Base64 is a third larger than the bytes it encodes and it
    // lands in the render-blocking bundle rather than in a file the browser can
    // fetch lazily and cache on its own. 1 kB keeps that for genuinely tiny
    // assets only.
    assetsInlineLimit: 1024,

    rollupOptions: {
      // The site, and the Studio as a page of its own (see studioPage).
      input: {
        main: resolve(import.meta.dirname, 'index.html'),
        studio: resolve(import.meta.dirname, 'studio/index.html'),
      },
      output: {
        /**
         * Split the three libraries out of the app chunk.
         *
         * They change far less often than the page does, so on a repeat visit
         * or a redeploy the browser can keep them: editing a section no longer
         * invalidates React and GSAP along with it. They also download in
         * parallel rather than as one long single-file transfer.
         *
         * Written as a function because Vite 8 bundles with Rolldown, whose
         * `manualChunks` takes a module id rather than Rollup's object map.
         */
        manualChunks: (id: string) => {
          if (!id.includes('node_modules')) return null
          // React's server renderer is the Studio's alone (Sanity renders some
          // previews with it). Left to the rule below, it doubled the chunk
          // every site page loads.
          if (/[\\/]node_modules[\\/]react-dom[\\/](server|cjs[\\/]react-dom-server)/.test(id)) return null
          if (/[\\/]node_modules[\\/](react|react-dom|scheduler)[\\/]/.test(id)) return 'react'
          if (/[\\/]node_modules[\\/]gsap[\\/]/.test(id)) return 'gsap'
          // framer-motion is deliberately not named here. Giving it a chunk of
          // its own made it a chunk of the entry, which Vite then emitted a
          // modulepreload for — so 130 kB was fetched at the highest priority on
          // every first load even though nothing above the fold uses it any
          // more. Left alone, it lands inside the one chunk that does.
          return null
        },
      },
    },
  },
})
