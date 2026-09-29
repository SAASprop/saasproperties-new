# 05 — Content model

No CMS. All copy, image paths and structured data live in three typed files, so
a text or asset change is a one-file edit and components hold no hardcoded copy.

| File | Exports | Scope |
| --- | --- | --- |
| `src/lib/property.ts` | `PROPERTY`, `galleryFrame()` | Everything about Reem Eleven |
| `src/lib/company.ts` | `COMPANY` | Everything on the home page |
| `src/lib/content.ts` | `BRAND`, `PROPERTY_NAV`, `HOME_NAV` | Brand constants and the two nav lists |

Each file defines interfaces above its data, so a missing field is a typecheck
error rather than an empty space on the page.

## `asset()`

Both content files declare:

```ts
const asset = (file: string) =>
  `${import.meta.env.BASE_URL}${file.split('/').map(encodeURIComponent).join('/')}`
```

Per segment, because `encodeURIComponent` on the whole string would escape the
`/` too and turn `floorplans/studio.jpg` into `floorplans%2Fstudio.jpg`, which
404s. **Every public asset reference goes through this.**

## `COMPANY` — the home page

```ts
COMPANY = {
  hero,           // HeroContent — see below
  introduction,   // caption, heading (clauses with an `italic` flag), body[], figures[]
  properties: {
    caption, heading, intro,
    groups: PropertyGroup[],
  },
}
```

```ts
interface PropertyItem {
  name: string
  /** null where no photography exists — rendered as a branded plate */
  image: { src: string; alt: string } | null
  /** `null` for a property with no page yet — the card renders unlinked. */
  href: string | null
}

interface PropertyGroup {
  place: string          // the emirate
  items: PropertyItem[]
}
```

`properties.groups` drives **both** the navbar popover
(`components/PropertiesPanel.tsx`) and the portfolio section
(`components/home/Properties.tsx`). Adding an emirate or a property is an entry
here and nothing else.

Ten projects: Abu Dhabi (Seamont, St. Regis Residences, SAAS Heights, Reem
Eleven, Reem Eight, Reem Nine, Reem Five, One Reem Island) and Dubai (SAAS
Hills, SAAS Tower). Only Reem Eleven has an `href`.

**`components/ProjectImage.tsx`** renders a project's picture, or — where
`image` is `null` — a plate: fine vertical rules rising out of a warm foot, with
the SAAS mark. All ten projects now have covers, so none use it today; it
stays as the fallback for the next project added without photography.

Covers live at `public/properties/<emirate>/<slug>/cover/cover.webp` (built by
the `cover()` helper in company.ts), converted to WebP at 1400px on the long
edge. Full-size originals are moved to `originals/`, which git ignores. An
optional `image.position` sets the crop's focal point — every use is a tall
portrait frame, so a landscape cover with the building off-centre needs one
(SAAS Heights uses `85% 50%`). The per-property folder layout is described in
`docs/property-photos.md`. **Never borrow another building's photograph**
for a project without one; Reem Nine and Reem Five used to show Reem Eleven's,
which a buyer who knows the island would catch.

A property is a **photograph and a name**. There is deliberately no status badge
and no blurb — labelling three of five "handed over" reads as a disclaimer
rather than as a portfolio. This was an explicit instruction; do not reintroduce
statuses.

## The shared hero

`components/scroll-story/ScrollStoryV3.tsx` is one component used by both pages,
parameterised by content:

```ts
interface HeroContent {
  eyebrow: string
  place: { name: string; detail: string }   // rendered as "name · detail"
  displayLines: readonly string[]           // stacked; two short words is the intent
  name: string                              // the section's accessible name
  standfirst?: boolean                      // false suppresses the italic line
  summary: string
  scrollHint: string
  media: Media
}
```

It defaults to the property's content; the home page passes `COMPANY.hero`.
Same layout, scrim, type and animation on both — one says SAAS Properties, the
other Reem Eleven. Keep it that way; do not fork it.

`standfirst: false` exists because the italic `name` under a split two-line title
reads as a subtitle ("Reem Eleven" under "REEM / ELEVEN") but as a duplicate
under "SAAS / PROPERTIES".

## `PROPERTY` — Reem Eleven

One large object with a typed slice per section: `overview`, `stats`, `features`,
`gallery`, `floorPlans`, `location`, `contact`, plus top-level identity
(`name`, `displayLines`, `logo`, `summary`, `status`, `place`, `specs`,
`travelTimes`, `primaryMedia`, `cta`).

`Media` is a discriminated union of `{ kind: 'image' }` and `{ kind: 'video' }`,
rendered by `components/PropertyMedia.tsx`.

## `content.ts`

- `BRAND` — name, email (`enquiries@saasproperties.com`), phone (display +
  E.164), socials, tagline.
- `PROPERTY_NAV` — Overview, Features, Gallery, Floor Plans, Location.
- `HOME_NAV` — About Us, Properties (`panel: 'properties'`), Leasing
  (`noHighlight`, points at the enquiry form until it has a page).

A nav item's `id` must match a real `section[id]` on that page, or the scroll
highlight silently never fires.

## Adding a property with its own page

1. Add the path to `ROUTES` in `src/lib/routes.ts`.
2. Add the item to the right group in `COMPANY.properties.groups`, with `href`
   set to the new route.
3. Create `src/pages/<Name>.tsx` returning a `PageShell` with its hero, nav list
   and a lazy below-fold component.
4. Add the branch in `App.tsx`.
5. Add its images to `public/` as WebP and reference them through `asset()`.

The `vite.config.ts` `staticRoutes` plugin reads `ROUTES` directly, so step 1
also gives the new page a real `index.html` on GitHub Pages — no separate step
and no way to forget.

## Placeholder markers

`TODO(copy)` unsigned-off wording · `TODO(asset)` stand-in image or video ·
`TODO(integration)` missing backend · `TODO(route)` link with nowhere to go.

Nineteen currently in the tree. See `07-state-and-backlog.md`.
