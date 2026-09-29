# 04 — Motion

GSAP owns scroll: ScrollTrigger scrubs, parallax, pinning, SplitText entrances.
Framer Motion owns `AnimatePresence` and the lightbox. **No component uses both.**

## Smooth scrolling (Lenis)

`src/lib/lenis-setup.ts` starts one Lenis instance from `PageShell`, driven by
GSAP's ticker (`lenis.raf` in `gsap.ticker`, `lagSmoothing(0)`, and
`ScrollTrigger.update` on Lenis scroll) so pins and Lenis read the same frame.
Skipped under reduced motion; touch stays native.

- **Every scripted scroll goes through `scrollPageTo()`** in
  `src/lib/smooth-scroll.ts` — never `window.scrollTo` or `scrollIntoView`,
  which Lenis would fight. That module has no runtime imports on purpose: the
  router (entry bundle) uses it.
- Pass `scrollPageTo` a **number**. Given an element, Lenis applies the
  element's `scroll-margin` itself, and an offset on top doubled it.
- Overlays lock the page with `body.style.overflow = 'hidden'`; a
  MutationObserver in lenis-setup stops/starts Lenis to match, so no overlay
  needs to know about Lenis.
- Nested vertical scrollers need `data-lenis-prevent` (the mobile menu, the
  contact form's country list).
- There is **no CSS `scroll-behavior: smooth`** — see 02.

## The house reveal pattern

Every animated section follows the same four steps, now extracted into
`src/lib/useSectionReveal.ts`:

1. Bail out if reduced motion is set.
2. Scope the work to a `gsap.context(() => {}, root)` so cleanup is total.
3. **Wait for `document.fonts.ready` and two nested `requestAnimationFrame`s**
   before building anything.
4. Build, then `ScrollTrigger.refresh()`.

```tsx
const root = useRef<HTMLElement>(null)

useSectionReveal(root, (section) => {
  const all = (sel: string) => gsap.utils.toArray<HTMLElement>(sel, section)
  // …build tweens and triggers…
  return () => mm.revert()   // optional cleanup for anything the context does not own
})
```

**The waiting is the part that matters.** These triggers are `once: true`, and
one built before the webfont swaps measures against the wrong layout and fires
immediately. No later `refresh()` can undo that.

**But `document.fonts.ready` is not enough on its own.** `index.html` loads the
Google Fonts stylesheet non-blocking, so for roughly the first second no font has
even been *requested* and the promise resolves at once. The fonts then land and
reflow the display type (the Introduction grows 26px at 1440 wide). `PageShell`
therefore also calls `ScrollTrigger.refresh()` on `document.fonts`
`loadingdone`. This was found because it made the pinned timeline start 26px
early and jump as it released.

Newer sections use the hook. Older ones still carry their own inline copy of the
same pattern; they behave identically and are left alone rather than churned.
Use the hook for anything new.

## Hiding before reveal

A section that animates in must not flash its final state first. The convention
is a `hm-hide` / `tl-hide` / `pf-item { visibility: hidden }` class in the
section's CSS, with `gsap.set(el, { visibility: 'visible' })` as the first line
of the build — and a `prefers-reduced-motion` block forcing
`visibility: visible !important` so a reduced-motion visitor never gets an
invisible section.

## Breakpoint-scoped animation

Use `gsap.matchMedia()` so tweens are built and reverted with the breakpoint,
rather than left inert below it:

```ts
const mm = gsap.matchMedia()
mm.add('(min-width: 768px)', () => {
  /* desktop-only parallax */
})
return () => mm.revert()
```

The portfolio rail does this — on a phone the row is a horizontal scroller and a
parallax drift would fight the scroll.

## The pinned timeline

`components/Timeline` is the one pinned section. The pattern, if another is ever
needed:

- Pin only under `(min-width: 1024px) and (min-height: 620px) and
  (prefers-reduced-motion: no-preference)`, via `gsap.matchMedia`. Everything
  else gets a native swipe strip from the same markup.
- The component sets `data-mode="pin"` on the section; CSS keys the pinned
  layout off that attribute, so without JS the section is a complete swipe strip.
- Scroll distance equals travel distance, and `scrub: true` — **no lag, no
  snap**. Both were tried and both made the section feel faster than the rest
  of the page (the lag caught up in a rush; the snap carried the track on by
  itself). Lenis provides the smoothing, so the track eases exactly like every
  other section. Measured: 300px of wheel moves the track 300px.
- The year ticks jump via `scrollPageTo()`.
- Per-frame DOM writes (rail fill, tick state, focus fade) go straight to the
  DOM in one `paint()` shared by both modes — never React state.

## Hover on touch

Hover styles that change state (lit, nudged, revealed) are wrapped in
`@media (hover: hover)`. On touch screens `:hover` sticks to the last element
tapped, which lit a second year on the timeline rail.

## SplitText

Used in the hero for per-character and per-word entrances. Two things to know:

- Stacked title lines are separate block `<span>`s, each with a **trailing
  space**, or `textContent` reads "SAASProperties" to a screen reader and to a
  search index.
- A `SplitText` target that can legitimately be absent must be **guarded**, not
  left to resolve empty — GSAP logs "target not found" on every load otherwise.
  The hero does this for the optional standfirst.

## Choreography vocabulary

The site has a consistent gesture, and new sections should use it rather than
invent a new one:

- A `clipPath: inset(0% 0% 100% 0%)` → `inset(0% 0% 0% 0%)` uncover from the foot
- The photograph inside settling back from ~1.22 scale over a longer duration
- Meta text fading and rising in behind it, offset ~0.45s
- The whole thing staggered ~0.09s across a row
- `ease: 'expo.out'` for the uncover, `power3.out` for text

Two speeds in one gesture is what makes it read as the same hand throughout.

## Performance rules

- Entrance timelines resolve in **about 1.3s**, not 2.7s. The body paragraph is
  what Chrome measures as LCP on the hero, and holding it back past ~1.2s put LCP
  over four seconds on a phone.
- The page is **not** opacity-gated on the loader. The loader is a fixed opaque
  overlay at `z-9999`; holding the page at `opacity: 0` underneath it changed
  nothing visually, stopped the browser reporting any content as painted, and
  repainted the whole subtree when it lifted.
- Below-fold sections mount on `requestIdleCallback` (fallback timer for Safari
  < 17), with `scroll` and `pointerdown` listeners as the safety net. Mounting
  them in the same tick as the loader lifting produced one three-second task.

## Reduced motion

`useMotionDisabled()` reads the media query. Under it:

- `useSectionReveal` returns before building anything
- The loader skips to its finished state
- `html { scroll-behavior: auto }`
- Every component CSS file has a block zeroing its transitions and forcing
  revealed state visible

Any new animation must be checked with the query on. A section that stays
invisible under reduced motion is a bug, and it is an easy one to ship.
