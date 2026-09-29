# 07 — Current state and backlog

**As of 22 September 2026.** Working tree clean, `main` level with `origin/main`
at `fa008ee`. This is the file that goes stale first — re-generate it against
the tree rather than trusting it blindly.

## What is built and working

**Home page (`/`)** — hero (shared component, SAAS Properties over
`Seamont.webp`) · Introduction ("The house", with a figures row) · Legacy
timeline · The portfolio · Contact · footer.

**Reem Eleven (`/properties/abu-dhabi/reem-eleven/`)** — hero · Overview ·
PropertyStats · Features · Gallery (two sets, CSS-driven 3D ring carousel plus a
lightbox) · Floor Plans · Location · Contact · footer.

**Navigation** — four home items (About Us, Properties, Leasing, Contact Us) with
a compact Properties popover grouped by emirate; five property items; hamburger
overlay below `lg`; pointer-following lume; scroll-driven active highlight.

**The portfolio** — ten plates on a full-bleed rail: drag (mouse), swipe or
trackpad, plus arrows; a hairline progress bar sized to the share in view;
photographs drift inside their frames as the rail moves. Fits one screen: ~738px
at 1440×900, ~637px at 1280×720, ~677px on a 390px phone.

**Legacy timeline** — horizontal, newest first (2026 → 2011). Pinned and
scroll-driven on desktop with a clickable year rail; a swipe strip on phones,
tablets and under reduced motion. ~482px of scroll per milestone at 1440 wide.

**Our Projects menu** — preview + numbered index of all ten, grouped by emirate.

**Home hero video** — the Seamont film, trimmed to 3.5s–75.5s (title and end
cards removed), cropped out of its baked-in 2.35:1 letterbox, audio removed.
`public/home/hero/hero-1600.mp4` (9.3 MB) for desktop and a centre-cropped
`hero-960.mp4` (4.5 MB) for phones, chosen by `<source media>` via the
optional `mp4Mobile` on `Media`. Poster is the cut's first frame and is what
`index.html` preloads. The 50 MB master is in `originals/home/hero/`.
Encoded with ffmpeg: H.264 High, CRF 30 / 32, `-movflags +faststart`.

**WhatsApp button** — home page only, fixed bottom-left (the Tawk.to bubble
owns bottom-right). Hidden over the hero's opening frame and rises in past 30%
of a screen, because the hero's bottom-left corner holds its title and scroll
cue. Uses `BRAND.phone.e164` — **still the placeholder number** — with a
pre-filled greeting.

**Our Projects page** (`/properties/`) — the shared hero in its `page`
variant, then a grid of all ten with an emirate filter (All / Abu Dhabi / Dubai,
animated with GSAP Flip, announced to screen readers). Each card: number,
emirate, name, one-line `summary` (from COMPANY, **TODO(copy)**), and an
action — "View project" for Reem Eleven (the whole card is a stretched link),
"Enquire" for the rest, which scrolls to the page's own enquiry form.
"View all projects" in the nav panel and in the home portfolio lead here; the
footer's "Our Projects" too.

**Contact Us page** (`/contact-us/`) — the inner-page hero (One Reem Island,
home of the Abu Dhabi sales gallery), then: contact details as a label/value
"spec sheet" beside a form with visible labels, inline validation (focus moves
to the first problem; the count is announced) and the shared country-code
picker; Our Locations — both sales galleries laid out identically, each with a
dark `MapFrame`, "Get directions" and "View on Google Maps", plus a phone-only
jump switch; and an accessible FAQ accordion (arrow/Home/End keys, closed
answers `inert`, CSS grid-rows animation). Content in `src/lib/contact-page.ts`.
Phone +971-800-27 and info@saasproperties.com are as supplied for this page —
**BRAND.phone / BRAND.email elsewhere are still the old placeholder number and
enquiries@**, and the WhatsApp button still uses the placeholder.

Shared pieces extracted for it: `Contact/CountryDialSelect.tsx` and
`Contact/countries.ts` (the Register Your Interest form uses them too),
`lib/enquiry.ts` (`sendEnquiry` — endpoint or mailto fallback — and the
project-interest hand-off from an "Enquire" card), `MapFrame.tsx` +
`map-frame.css` (the Reem Eleven Location section's dark map styles).

The Our Projects page no longer has Register Your Interest: its bar's Contact
Us goes to /contact-us/ (`PageShell contactTo`), and each card's "Enquire" opens
the Contact Us form with "I would like to know more about <project>." filled in.
The footer's Contact Us goes to the page on every page.

**Inner-page hero** — `HeroContent.variant: 'page'` on ScrollStoryV3: 72svh
(34–52rem), breadcrumb in the meta line, no scroll cue, a smaller title. The
intended hero for About Us and Contact Us when they become pages — **they are
still sections of the home page.**

**Leasing** — goes to https://www.fedary.com/en in a new tab (`LEASING_URL`),
from the bar, the mobile menu and the footer. `NavItem` now takes `href`
(external) and `to` (a section on another page).

**Page titles** — `useDocumentTitle` per page; index.html's single <title>
had every page named "Reem Eleven".

**Navigation bar** — slides up out of view on scroll down (past 160px) and back
on any scroll up. Held in view while a menu is open or keyboard focus is inside
it (keyboard only — a mouse click does not pin it).

## Outstanding — ranked

### 1. The 28.5 MB Reem Eleven hero video
`public/ReemEleven.mp4` is the un-encoded master and `PROPERTY.primaryMedia` is
`kind: 'video'` pointing at it, so the property page hero streams it in
production. This is by far the largest single performance liability on the site.
It needs a proper encode — an HLS ladder, or at minimum a faststart H.264 at a
sane bitrate:

```bash
ffmpeg -i ReemEleven.mp4 -c:v libx264 -crf 23 -preset slow -profile:v high \
  -vf scale=1920:-2 -an -movflags +faststart ReemEleven-1080.mp4
```

An earlier attempt to encode it in-browser with ffmpeg.wasm never completed.

### 2. Placeholder copy that would go public
All invented, all marked `TODO(copy)`:

- Phone `+971 2 123 4567` (`BRAND.phone`)
- All five social links are bare platform domains, not SAAS accounts
- Founded 2011, "900+ residences", "fifteen years", "5 Addresses", "2 Emirates"
- Travel times (Corniche 12 min, Airport 25 min, Yas 20 min) — unverified
- Reem Eleven's unit count

The email `enquiries@saasproperties.com` is real.

### 3. No form backend
`PROPERTY.contact.endpoint` is `null`, so every enquiry falls back to opening the
visitor's mail client with a pre-filled `mailto:`. Works, but it loses anyone
without a configured desktop mail app and there is no record of the submission.

### 4. Nine of ten projects have no page
Only Reem Eleven has `href`; the rest render unlinked by design. All ten have
real cover photography in `public/properties/*/*/cover/`. St. Regis
Residences' cover is only 936×554 and slightly soft on a retina portfolio plate
— replace when a larger file exists. **"St. Regis Residences" and
"SAAS Heights"** were supplied as "st regis residence" and "SAAS Height" —
confirm the marketing names. Seamont's image is `Seamont.webp`, the home hero
plate, assumed from its filename to be that building. Leasing has no page and
points at the enquiry form with `noHighlight`.

### 5. Smaller items
- Gallery, floor plan and location imagery are frames pulled from the reel,
  standing in until photography lands (`TODO(asset)`).
- Floor plan PDFs are not in `public/` and the download URLs are unset.
- The root `README.md` is stale — lists React Router and hls.js as dependencies,
  says `base` is hardcoded, says all content is in `content.ts`. None is true.
- `src/lib/content.ts` still holds `SCRUB_VIDEO` / `HERO_VIDEO` / `KUULA_TOUR`
  constants from an earlier design that nothing renders. Dead weight worth a
  pass.
- One lint warning: `LoadingScreen.tsx:88` sets state synchronously in an effect.

## Decisions worth not re-litigating

These were asked for explicitly and reversing them will be noticed:

- **No "Now selling" / "Handed over" badges.** A property is an image and a name.
- **The menu item is "Our Projects"**, and it is a popover, not a full-screen
  mega-menu.
- **The timeline runs newest first**, horizontally.
- **The submit button is white**, not champagne.
- **The home hero is the Reem Eleven hero component**, not a copy of it — same
  layout, scrim, type and animation, different content.
- **Cormorant Garamond** replaced Playfair Display for display type, across all
  pages.
- **The Legacy timeline lives on the home page**, not the property page — it is
  company history.
- **Enquire is last on the property page.**
- The "Why the Island", philosophy and vision sections were all cut. The page
  reads tighter without them.
- The gallery carousel's 3D positioning and animation are **CSS, not JavaScript**
  — a constraint carried from the original brief.

## Bugs already fixed — do not reintroduce

- `.g-stage:focus-within` froze the gallery ring after closing the lightbox,
  because focus returns to a card inside the stage. It is `:has(:focus-visible)`.
- A one-shot IntersectionObserver for the nav highlight resolved sections before
  the lazy chunk mounted and froze on the first item. It re-queries on scroll.
- A `<div>` inside an `<ol>` in the timeline shifted every `:nth-child` and
  silently reversed the alternation.
- `grid-column` without `grid-row` let auto-placement stack the milestones.
- Stacked hero title lines need trailing spaces or `textContent` reads
  "SAASProperties".
- Naming `framer-motion` in `manualChunks` made it an entry chunk with a
  `modulepreload`.
- Three Features images were deleted from disk and never committed, so they 404'd
  in production only.
- `scrollToId` measured arrival against 0, but every section has a 6rem
  scroll-margin, so it never arrived and re-aimed for its full 4s budget —
  dragging the page back against the visitor's own scroll. It now measures
  against the margin and stops on any wheel, touch or key input.
- Timeline dots and rule were positioned by two different paddings; every dot
  sat 3px above the line. Both now share one `--tl-axis`.
- CSS `scroll-behavior: smooth` on `html` broke ScrollTrigger snapping. Removed;
  in-page links go through `scrollToId()`.
- The menu preview matched layers by object identity against a freshly created
  object, so after the first hover every layer faded out. It matches by item.
