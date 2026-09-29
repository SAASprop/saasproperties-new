import { copyFileSync, existsSync, mkdirSync } from 'node:fs'
import { join } from 'node:path'
import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import { ROUTES } from './src/lib/routes.js'

/**
 * Give every client-side route a real file on disk.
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
 * The route list is imported from the app rather than restated here, so adding a
 * route cannot silently forget this step. The dev server needs none of it: it
 * falls back to index.html on its own, which is why deep links have always
 * worked locally and only ever broke once deployed.
 */
function staticRoutes(): Plugin {
  let outDir = 'dist'

  return {
    name: 'static-routes',
    apply: 'build',
    configResolved(config) {
      // Taken from the resolved config rather than assumed, so an --outDir on
      // the command line is still honoured.
      outDir = config.build.outDir
    },
    closeBundle() {
      const index = join(outDir, 'index.html')
      if (!existsSync(index)) return

      // The catch-all.
      copyFileSync(index, join(outDir, '404.html'))

      // And a real file per route. ROUTES.home is the index that already exists.
      for (const route of Object.values(ROUTES) as string[]) {
        const clean = route.replace(/^\/+|\/+$/g, '')
        if (!clean) continue
        const dir = join(outDir, clean)
        mkdirSync(dir, { recursive: true })
        copyFileSync(index, join(dir, 'index.html'))
      }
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
  plugins: [react(), staticRoutes()],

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
