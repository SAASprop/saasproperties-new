# 02 — Architecture

## Directory map

```
src/
├── App.tsx                  Route switch + legacy hash redirect
├── main.tsx                 createRoot
├── index.css                Design tokens + shared utility classes
├── lib/
│   ├── routes.ts            ROUTES — every path, base-prefix-free
│   ├── router.ts            href, currentPath, navigate, scrollToId, useRoute
│   ├── property.ts          PROPERTY — all Reem Eleven content
│   ├── company.ts           COMPANY — all home page content
│   ├── content.ts           BRAND, PROPERTY_NAV, HOME_NAV
│   ├── useSectionReveal.ts  The house GSAP reveal pattern, as a hook
│   ├── reveal.ts            useRevealed — has the loader cleared
│   └── motion.ts            useMotionDisabled — reduced motion
├── pages/
│   ├── Home.tsx
│   └── ReemEleven.tsx
├── components/
│   ├── PageShell.tsx        The frame both pages sit in
│   ├── Navbar.tsx           Bar, pointer-following lume, properties popover
│   ├── PropertiesPanel.tsx  Popover + mobile sheet contents
│   ├── LoadingScreen.tsx    The curtain
│   ├── HomeBelowFold.tsx    Home page body (lazy boundary)
│   ├── PropertyBelowFold.tsx Property page body (lazy boundary)
│   ├── scroll-story/        The shared hero (ScrollStoryV3)
│   ├── home/                Home-only sections (Introduction, Properties)
│   ├── Overview|Features|Gallery|FloorPlans|Location|Contact|Timeline|PropertyStats/
│   └── *.css                Per-component stylesheets, imported by the component
└── hooks/                   useIsMobile, useMediaQuery, usePrefersReducedMotion, useGallerySets
```

Convention: a section is a folder with `index.tsx` + `styles.css`, or a single
`.tsx` with a sibling `.css` imported by it. Tailwind does the layout; the CSS
file holds anything Tailwind is a poor fit for — keyframes, `clip-path`,
multi-stop gradients, `:has()` selectors, scroll-snap.

## Routing

No router library. `src/lib/router.ts` provides:

| Export | Does |
| --- | --- |
| `href(path)` | Prefixes `import.meta.env.BASE_URL` — always use for links |
| `currentPath()` | Strips the base, returns the app-relative path |
| `navigate(path, { hash, replace })` | pushState + scroll |
| `scrollToId(id)` | Smooth-scrolls to a section |
| `useRoute()` | Subscribes to popstate |
| `<Link to>` | Anchor that intercepts the click |

`App.tsx` maps a path to a page and falls through to Home for anything unknown.
It also forwards old anchored links: the property page used to live at `/`, so
`/#gallery` is redirected once, on load, to the property page.

### `scrollToId` and the settle loop

Section targets can move under a smooth scroll, because the below-fold chunk
mounts lazily and grows the page mid-flight. `scrollToId` re-aims every 350ms
until the target is within 8px. Without it an in-page link lands thousands of
pixels short. Do not replace it with a plain `scrollIntoView`.

## Code splitting

- Each **page** is its own `lazy()` chunk (`App.tsx`).
- Each page's **below-fold body** is a second `lazy()` chunk, split at
  `HomeBelowFold` / `PropertyBelowFold`. Those files exist purely to give the
  splitter a boundary.
- `manualChunks` in `vite.config.ts` names **`react`** and **`gsap`** only.
  It is a *function taking a module id*, because Vite 8 bundles with Rolldown —
  Rollup's object-map form does not work.
- **framer-motion is deliberately not named.** Giving it a chunk made it a chunk
  of the entry, which Vite then emitted a `modulepreload` for, fetching 130 kB at
  top priority on every first load for something nothing above the fold uses.

## The reveal gate

Three pieces of state, easy to confuse:

| Hook | Means |
| --- | --- |
| `useRevealed()` | The loading screen has finished. Hero entrance animations wait on this or they play behind the curtain. |
| `useMotionDisabled()` | `prefers-reduced-motion: reduce`. Every animation bails and leaves the settled frame. |
| `belowFoldMounted` (PageShell) | The body has been put on the page — on `requestIdleCallback`, or immediately on first scroll or pointerdown. |

`PageShell` calls `ScrollTrigger.refresh()` one frame after the loader clears,
because every trigger position was measured with the scrollbar locked and is
stale by a few pixels once it returns.

## The navbar

- `links: readonly NavItem[]`; `NavItem` is `{ label, id, panel?, noHighlight? }`.
- `panel: 'properties'` turns the item into a hover popover (home page only). The
  item is labelled **"Our Projects"**; the popover is `PropertiesPanel.tsx` — a
  hover-following preview beside a numbered index of all ten projects, grouped by
  emirate.
- `noHighlight` keeps an item from lighting up for a section it does not own.
- The active section is tracked by a **re-querying, rAF-coalesced scroll
  handler**, not a one-shot IntersectionObserver. An observer that resolves
  sections once at mount sees none of them, because the below-fold chunk has not
  mounted yet — this was a real bug where the highlight froze on the first item.
- The lume (the pool of light that follows the pointer) is driven by
  `gsap.quickTo`, and lives in `.nav-lume` at `z-index: -1` inside an isolated
  container. The pill does **not** clip its overflow — `.nav-lume-clip` wraps the
  lume instead — so the popover can escape it.
- Below `lg` the bar becomes a hamburger overlay whose links align to the X
  button. The overlay is `overflow-y-auto` with `overscroll-contain`.

## In-page links

There is **no `scroll-behavior: smooth` in CSS**, on purpose: it re-eases every
scroll position a script sets, which broke GSAP's snap on the pinned timeline.
Every in-page link goes through `scrollToId()`, including bare `href="#…"`
anchors, which intercept the click and call it. Do not add the CSS rule back.

## Contact form

`src/components/Contact/` collects the enquiry and posts to `PROPERTY.contact.endpoint`.
That endpoint is currently **`null`**, so the form falls back to opening a
`mailto:` to `BRAND.email` with the fields filled in. The country dial-code
selector uses local SVG flags in `src/assets/flags/`.
