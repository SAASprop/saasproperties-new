# 03 — Design system

Dark theme only. There is no light mode and nothing should assume one.

## Colour tokens

Declared as HSL triplets on `:root` in `src/index.css`, mapped to Tailwind
colours in `tailwind.config.js`. **Always use the token. Never an arbitrary hex
for a brand colour.**

| Token | Value | Use |
| --- | --- | --- |
| `bg` | `0 0% 4%` (#0a0a0a) | The page's ground |
| `surface` | `0 0% 8%` | Cards, image placeholders |
| `text` | `0 0% 96%` | Body and headings |
| `muted` | `0 0% 64%` | Secondary copy |
| `stroke` | `0 0% 26%` | Hairlines, rules |
| `accent` | `0 0% 96%` | Same as text; kept separate for intent |
| `champagne` | `38 38% 70%` | Eyebrows, markers, warm hairlines |

Two fixed gradient stops for the blue accent: `--accent-from: #89aacc`,
`--accent-to: #4e85bf`. Do not substitute other stops. **Use champagne or the
blue gradient within a section, not both** — they fight.

Alpha is available through the token: `hsl(var(--text) / 0.08)`, or in Tailwind
`text-champagne/70`.

## Typography

| Role | Face | Weights |
| --- | --- | --- |
| Display (`font-display`, `h1`–`h3`) | **Cormorant Garamond** | 400, 500, 600; italic 400, 500 |
| Body (`font-body`, default) | **Inter** | 300, 400, 500 |

`500` is the display default — set in `@layer base` because Cormorant is an
old-style face drawn lighter than the Didone it replaced, so the same numeric
weight reads thinner.

Section headings are uppercase display with tight tracking, roughly:

```html
<h2 className="font-display text-3xl uppercase leading-[1.08] tracking-[-0.02em]
               text-text sm:text-4xl lg:text-[2.75rem]">
```

Fonts load from Google Fonts **without blocking render** — the stylesheet is
linked as `media="print"` and flipped to `all` on load, with a `<noscript>`
fallback. Do not convert it to a plain blocking `<link>`.

## Layout

The standard container, used by nearly every section:

```html
<div className="mx-auto max-w-[1600px] px-5 md:px-[3.75rem]">
```

`<main>` is `mx-auto max-w-[1600px]`. To break out of it, use `.full-bleed`
(`width: 100vw; margin-left: calc(50% - 50vw)`), which is valid only because the
shell is centred and `body` sets `overflow-x: hidden`.

Sections get `scroll-margin-top: 6rem` so anchors clear the fixed bar.

**Height discipline:** the owner has repeatedly asked for sections that fit a
laptop screen. Check a section's rendered height at 1280×720 before calling it
done. As a reference, the home portfolio is ~648px at that size and the
about section ~758px at 1440×900; the Legacy timeline is intentionally tall
because it is a scroll story.

## Shared utility classes (`src/index.css`)

| Class | Does |
| --- | --- |
| `.eyebrow` | The section label — 0.9375rem, uppercase, `0.22em` tracking, champagne |
| `.full-bleed` | Escapes the 1600px shell to the viewport edges |
| `.img-fade-y` | Sinks an image's top and bottom into the page |
| `.nav-lume` | The navbar's travelling highlight |
| `.gradient-border-ring` | Soft halo around pill buttons on hover |
| `.accent-gradient` / `.accent-gradient-text` | The blue gradient as fill or text |

### `.img-fade-y` — read before using

Applied as its own absolutely-positioned layer over an image, **never** as a
filter or an opacity on the image itself (that washes out the whole photograph,
which is the opposite of the point).

It resolves to `hsl(var(--bg))` — the page's #0a0a0a — and not to pure black.
Black would leave the fade darker than the sections either side, trading a hard
edge for a dark band just inside it. Matching the surrounding colour exactly is
what makes the seam disappear.

Tunable per section through its variables rather than by writing a new gradient:

```css
--fade-scrim: 0;          /* opacity across the clear middle; raise it where type sits over the image */
--fade-edge: 0.92;        /* opacity just inside each edge — not 1, or the fade has nowhere to travel */
--fade-top: 7%;
--fade-clear-start: 24%;
--fade-clear-end: 76%;
```

## Component CSS conventions

- Class names are prefixed per component: `.pp-*` (properties panel), `.pf-*`
  (portfolio rail), `.tl-*` (timeline), `.g-*` (gallery), `.hero-v3__*`.
- Easing is `cubic-bezier(0.16, 1, 0.3, 1)`, usually held in a local
  `--<prefix>-ease` variable.
- Transitions are slow by this site's standards — 400–900ms is normal.
- Every file ends with a `@media (prefers-reduced-motion: reduce)` block that
  turns its transitions off and forces any hidden reveal state visible.

## Images

- WebP throughout. Source JPEGs are converted and removed, not kept alongside.
- Hero-scale plates land around 1400px on the long edge and 150–300 kB.
- Always set `width` and `height` so the layout does not shift.
- `loading="eager"` for the first few in a row, `lazy` after; `decoding="async"`
  throughout.
- Reference via `asset()` or `import.meta.env.BASE_URL`, never a bare `/path`.
