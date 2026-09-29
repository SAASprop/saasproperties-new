# 01 — Orientation

## What this is

The SAAS Properties marketing website. SAAS Properties is a luxury residential
developer that has built on Reem Island, Abu Dhabi since 2011 and now also holds
addresses in Dubai.

The site is a four-page static build:

| Route | Page | Source |
| --- | --- | --- |
| `/` | Company home page | `src/pages/Home.tsx` |
| `/properties/abu-dhabi/reem-eleven/` | Reem Eleven property page | `src/pages/ReemEleven.tsx` |
| `/properties/` | Our Projects — every project in a filterable grid | `src/pages/Projects.tsx` |
| `/contact-us/` | Contact Us — details, form, two sales galleries with maps, FAQ | `src/pages/Contact.tsx` |

The route shape `/properties/<emirate>/<project>/` is deliberate: a second
development is a new entry in `src/lib/routes.ts` plus a page component, and
nothing else needs to know.

Live at **https://saasprop.github.io/** once the repository is named `saasprop.github.io` (until then, https://saasprop.github.io/saasproperties-new/)
Repo: **https://github.com/SAASprop/saasproperties-new**

## Stack

| | |
| --- | --- |
| Build | Vite 8 (**Rolldown** bundler, not Rollup) |
| UI | React 19.2, TypeScript ~6.0 (strict, nodenext resolution) |
| Styling | Tailwind CSS 3.4 + per-component plain CSS files |
| Motion | GSAP 3.15 (ScrollTrigger, SplitText, Flip), Framer Motion 13 |
| Scroll | Lenis 1.3 (smooth wheel scrolling; touch left native) |
| Icons | lucide-react |
| Lint | oxlint |
| Host | GitHub Pages — the root when the repo is `saasprop.github.io`, else `/<repo>/` (the workflow reads which) |

There is **no React Router** — routing is a small dependency-free module in
`src/lib/router.ts`. There is no hls.js, no state library, no CMS, no server.
The root `README.md` is out of date and still mentions some of these.

## Commands

```bash
npm install
npm run dev        # http://localhost:5173/
npm run build      # tsc -b && vite build → dist/
npm run preview    # serve the production build
npm run lint       # oxlint
```

Useful during work:

```bash
npx tsc -b --force        # typecheck only
npx oxlint src            # lint only
MSYS_NO_PATHCONV=1 VITE_BASE=/saasproperties-new/ npm run build   # Pages build locally
```

The dev server runs at the **root** (`/`), not under a subdirectory. Only the CI
build sets `VITE_BASE`. On Git Bash for Windows, `MSYS_NO_PATHCONV=1` is required
or the shell mangles the leading-slash value into a Windows path.

## Page composition

Both pages are the same three parts:

```
PageShell
├── LoadingScreen        (curtain; sets `revealed` when done)
├── Navbar               (links for this page, optional project wordmark)
└── main
    ├── RevealProvider → hero      (ScrollStoryV3, shared by both pages)
    └── belowFold                  (lazy chunk, mounted on idle)
```

`src/pages/Home.tsx` and `src/pages/ReemEleven.tsx` are each about 25 lines,
because everything shared lives in `PageShell`. A third page is a hero, a body
and a nav list.

**Home below the fold** (`src/components/HomeBelowFold.tsx`):
Introduction → Timeline (Legacy) → Properties (portfolio) → Contact → ContactFooter

**Property below the fold** (`src/components/PropertyBelowFold.tsx`):
Overview → PropertyStats → Features → Gallery → FloorPlans → Location → Contact → ContactFooter

Section order in those two files is the page's order, so they are the fastest
way to read what a page is made of.

## Where to look first

| Question | File |
| --- | --- |
| What routes exist | `src/lib/routes.ts` |
| How navigation works | `src/lib/router.ts`, `src/components/Link.tsx` |
| What a page is made of | `src/components/HomeBelowFold.tsx`, `PropertyBelowFold.tsx` |
| Colours, type, shared utilities | `src/index.css`, `tailwind.config.js` |
| Copy and assets | `src/lib/property.ts`, `company.ts`, `content.ts` |
| Build and deploy | `vite.config.ts`, `.github/workflows/deploy-pages.yml` |
