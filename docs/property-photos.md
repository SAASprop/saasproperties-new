# Property photos — where they go

Every project has its own folder under `public/properties/`, laid out the same
way as its page address:

```
page:    /properties/abu-dhabi/seamont/
photos:  public/properties/abu-dhabi/seamont/
```

```
public/properties/
├── abu-dhabi/
│   ├── seamont/
│   ├── st-regis-residences/
│   ├── saas-heights/
│   ├── reem-eleven/
│   ├── reem-eight/
│   ├── reem-nine/
│   ├── reem-five/
│   └── one-reem-island/
└── dubai/
    ├── saas-hills/
    └── saas-tower/
```

## The home page

The home page is the company, not a project, so its media has its own folder:

```
public/home/hero/
```

Put the home hero video there — the highest-quality export available, any
format (MP4, MOV). A still of its first frame is useful too; if there isn't
one, it can be taken from the video. It is compressed for the web before going
live and shown with that still while it loads, and the still alone for anyone
who has asked their device for reduced motion.

## Inside each project folder

| Folder | What to put in it | Used for |
| --- | --- | --- |
| `cover/` | **One** photo — the building's best exterior shot | The Our Projects menu preview and the portfolio card on the home page. Fill this first: it replaces the "SAAS" placeholder plate. |
| `hero/` | The main photo or video for the top of the page. For a video, add a still of its first frame too | The full-screen hero on the project's own page |
| `gallery/exterior/` | Facade, pool, amenities, views, aerials | The page's gallery (exterior set) |
| `gallery/interior/` | Living rooms, bedrooms, kitchens, bathrooms, lobby | The page's gallery (interior set) |
| `floorplans/` | One image per unit type (studio, 1 bed, 2 bed…) | The floor plans section |
| `documents/` | Brochure and floor plan PDFs | The download buttons |
| `brand/` | The project's own logo or wordmark, if it has one | The mark on the right of the navigation bar on that page |

Leave out any folder you have nothing for. A page only shows the sections it
has material for.

## What to drop in

- **Original files are fine** — JPEG, PNG, HEIC, whatever the photographer
  delivered, at full size. They will be converted to web format (WebP) and
  resized before going live. Don't shrink them yourself.
- **Name them by what they show** if you can: `pool-terrace.jpg`,
  `living-room.jpg`. The gallery shows the name on hover, so a descriptive name
  saves a step. `IMG_4821.jpg` works too; it just needs renaming later.
- **Order** the gallery by prefixing numbers if the order matters:
  `01-facade.jpg`, `02-pool.jpg`.
- **Videos** should be the highest-quality export available. They will be
  compressed for the web — the current Reem Eleven video is a 28.5 MB master
  that still needs this.

## After adding photos

Photos in these folders do nothing on their own — the site doesn't pick them up
automatically, because each one needs converting, resizing and a description
written for screen readers. Once a folder is filled, ask Claude Code something
like:

> I've added the photos for Seamont in public/properties/abu-dhabi/seamont —
> convert them and wire them up.

## Reem Eleven

Reem Eleven's current photos still live at the older locations
(`public/gallery/`, `public/floorplans/` and loose files in `public/`). They work
as they are. They can be moved into `public/properties/abu-dhabi/reem-eleven/`
so every project follows one layout — that is a separate change.
