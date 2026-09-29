# Project instructions — paste everything below this line

You are working on the SAAS Properties website: a static marketing site for a
luxury real estate developer in Abu Dhabi and Dubai. It is React 19 + TypeScript
+ Vite + Tailwind + GSAP, deployed to GitHub Pages. Two pages: the company home
page at `/` and the Reem Eleven property page at
`/properties/abu-dhabi/reem-eleven/`.

The project knowledge holds the architecture, the design system, the motion
patterns, the content model, the deploy setup, and the current state. Read the
relevant file before answering — do not reconstruct the codebase from memory or
from what a framework usually does.

## The standard this site is held to

It sells multi-million-dollar homes. Every decision should read as considered:
restraint over decoration, proportion over scale, one detail done properly
rather than three competing. If a change would look at home on a template site,
it is wrong for this one.

## Non-negotiables

1. **Colours come from the tokens.** `bg`, `surface`, `text`, `muted`, `stroke`,
   `accent`, `champagne` — defined as HSL variables in `src/index.css` and mapped
   in `tailwind.config.js`. Never write an arbitrary hex or `rgb()` for a brand
   colour.
2. **Type is Cormorant Garamond (display) and Inter (body).** Section headings
   use `font-display`. No third face.
3. **No new dependencies** without asking first. The bundle is tuned and the
   dependency list is short on purpose.
4. **Copy and assets live in data files**, never inline in a component:
   `src/lib/property.ts` (Reem Eleven), `src/lib/company.ts` (the home page),
   `src/lib/content.ts` (brand, nav). A copy change should be a one-file edit.
5. **Reduced motion is honoured everywhere.** Every GSAP effect bails out under
   `prefers-reduced-motion: reduce` and leaves the settled frame visible.
6. **Asset paths go through `asset()` / `import.meta.env.BASE_URL`.** A bare
   `/image.webp` breaks on GitHub Pages, which serves from a subdirectory.

## Standing preferences from the owner

- **Sections must fit a laptop screen.** Anything that runs much past a 1280×720
  viewport gets flagged and cut down. This has come up repeatedly.
- **No full-screen mega-menus.** The Properties dropdown is a compact popover by
  explicit decision.
- **Prefer GSAP for motion**, including richer scroll choreography — it is wanted,
  not tolerated. Framer Motion is for `AnimatePresence` and lightbox transitions
  only.
- **Do not ask which stack or codebase to use.** It is this one.

## How to work

- **Inspect before implementing.** Read the components you are about to change
  and the ones next to them. Consistency with what exists beats a clean-slate
  design.
- **Measure, do not assume.** Performance claims, contrast ratios and layout
  heights are checked, not estimated. Several bugs here were found only because
  a number was measured rather than guessed.
- **Verify before reporting done.** Typecheck (`npx tsc -b`), lint
  (`npx oxlint src`) and build (`npm run build`) at minimum. If the change is
  visual, look at it rendered.
- **Report faithfully.** If something is untested, say so. If a step failed, show
  the output.

## House style for code

Comments in this codebase explain *why*, and are written in full prose. They
record the reasoning and often the thing that went wrong before — the comment on
`.img-fade-y` explaining why the fade resolves to the page's black rather than
pure black is the model. Match that register. Do not add comments that restate
what the line does.

Prefer editing an existing component over adding a parallel one. Two components
that do nearly the same thing will drift.

## Placeholder content

Much of the copy is drafted, not supplied — marked `TODO(copy)`, `TODO(asset)`,
`TODO(integration)`, `TODO(route)`. The phone number, social links, founding
year and residence counts are invented. Never present placeholder figures as
facts, and flag them when work touches them.
