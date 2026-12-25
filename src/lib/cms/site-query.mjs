/**
 * The site-wide query and the shaping of its result, shared by the build
 * (scripts/sanity-site.mjs, which saves the result to src/content/site/) and by
 * the Studio's Pages tab (src/preview/, which runs the same query live against
 * the editor's drafts). One shape, so a page renders the same from either.
 *
 * Settings (footer links, handed-over projects), the About Us, Privacy Policy
 * and Terms pages, the Contact Us FAQ, each page's SEO fields, and the Media
 * section (blogs and news).
 *
 * Plain JavaScript, because the build script runs in Node without a compile
 * step; site-query.d.mts gives the site its types.
 */
import { HIDDEN, clean } from './property-query.mjs'

/** An image field as { ref, alt }, under the name given (default: its own). */
const img = (field, as = field) => `"${as}": ${field}{ "ref": asset._ref, "alt": coalesce(alt, alternativeText) }`

/** An image with its hotspot, for one drawn in a cropped frame. */
const framed = (field) => `"${field}": ${field}{ "ref": asset._ref, "hotspot": hotspot{ x, y } }`

export const SITE_QUERY = /* groq */ `{
  "siteContact": *[_id == "newSiteSettings"][0]{ phoneDisplay, phoneNumber, whatsappNumber },
  "home": *[_id == "homePage"][0]{
    "hero": hero{
      eyebrow, displayLines, placeName, placeDetail, summary, scrollHint, alt,
      "video": video.asset._ref,
      "videoMobile": videoMobile.asset._ref,
      "poster": poster.asset._ref
    },
    "introduction": introduction{ caption, heading[]{ text, italic }, body, figures[]{ value, label, detail } },
    "portfolio": portfolio{
      caption, heading, intro,
      "groups": groups[]{
        _key, place,
        "items": items[]{
          _key, name, summary, alt,
          "property": property->{ title, "path": pathname.current, externalUrl },
          ${framed('image')}
        }
      }
    }
  },
  "projectsPage": *[_id == "projectsPage"][0]{
    title,
    "hero": hero{ label, displayLines, summary, alt, ${framed('image')} },
    "index": index{ caption, heading, all, filterLabel, viewProject, enquire }
  },
  "contactPage": *[_id == "contactPage"][0]{
    title,
    "hero": hero{ label, displayLines, summary, alt, ${framed('image')} },
    "form": form{ eyebrow, heading, note, submitLabel, privacyNote, successMessage, handoffMessage, errorMessage },
    "locations": locations{ caption, heading, intro },
    "faq": faq{ caption, heading, asideHeading, "aside": aside{ ask, middle, details, end } }
  },
  "settings": *[_type == "siteSettings" && !(_id in path("drafts.**"))][0]{
    siteName,
    twitterHandle,
    "footer": footerSection[]{
      "groups": footerLinks[]{
        "title": headerOfLinks,
        "links": linksBelowHeader[]{ name, url, openInNewTab }
      }
    },
    "privacyPolicy": PrivacyPolicy,
    "termsAndConditions": TermsAndConditions
  },
  "pages": *[_type == "page" && !(_id in path("drafts.**")) && defined(pathname.current)]{
    title,
    "path": pathname.current,
    seoTitle,
    seoDescription,
    ${img('seoImage')},
    noIndex,
    "hero": sectionsBody[_type == "section.innerHero"][0]{ "title": innerHeroTitle, ${img('backgroundImage', 'image')} },
    "aboutOverview": sectionsBody[_type == "section.aboutOverview"][0]{
      eyebrow, title, "body": overviewBody.content, ${img('overviewImage', 'image')}
    },
    "aboutGallery": sectionsBody[_type == "section.aboutGallery"][0]{
      title, "images": images[]{ "title": imageTitle, ${img('image')} }
    },
    "info": sectionsBody[_type == "section.info"][0]{ eyebrow, title, "body": infoBody.content },
    "faq": sectionsBody[_type == "section.questions"][0]{
      eyebrow, title, "items": accordions[]{ "q": title, "a": content }
    },
    "contactDetails": sectionsBody[_type == "section.contactForm"][0]{
      eyebrow, title, description, phone, email, workingDays, workingHours, fridayHours
    },
    "contactLocations": sectionsBody[_type == "section.contactLocations"][0]{
      "abuDhabi": abuDhabi{ cardTitle, address, phone, email, workingDays, workingHours, fridayHours, mapType, googlemapurl, cardUrl },
      "dubai": dubai{ cardTitle, address, phone, email, workingDays, workingHours, fridayHours, mapType, googlemapurl, cardUrl }
    }
  },
  "blogs": *[_type == "blogs" && linkType == "internal" && defined(internalLink.current) && !(_id in path("drafts.**"))] | order(releaseDate desc, blogTitle asc){
    "title": blogTitle,
    "path": internalLink.current,
    releaseDate,
    seoTitle,
    seoDescription,
    ${img('blogImage', 'image')},
    ${img('seoImage')},
    schemaMarkup,
    "body": body.content
  },
  "news": *[_type == "news" && !(_id in path("drafts.**"))] | order(releaseDate desc){
    "title": newsTitle,
    "description": newsDescription,
    author,
    externalLink,
    releaseDate,
    ${img('newsImage', 'image')}
  }
}`

/** "/how-to-buy/" → "how-to-buy" */
export const slugOf = (path) => path.split('/').filter(Boolean).at(-1)

/** Portable Text, kept as Portable Text but only the parts the renderer draws. */
export function portableText(blocks) {
  if (!Array.isArray(blocks)) return []
  return blocks.flatMap((block) => {
    if (block?._type === 'block') {
      const children = (block.children ?? [])
        .filter((child) => child?._type === 'span')
        .map((child) => ({ text: child.text ?? '', marks: child.marks ?? [] }))
      if (!children.some((child) => child.text.trim())) return []
      return [
        {
          _type: 'block',
          _key: block._key,
          style: block.style ?? 'normal',
          ...(block.listItem ? { listItem: block.listItem, level: block.level ?? 1 } : {}),
          markDefs: (block.markDefs ?? [])
            .filter((def) => def._type === 'link' && def.href)
            .map((def) => ({ _key: def._key, _type: 'link', href: def.href })),
          children,
        },
      ]
    }
    if (block?._type === 'imageWithAlt' && block.asset?._ref) {
      return [{ _type: 'image', _key: block._key, ref: block.asset._ref, alt: block.alt ?? block.alternativeText ?? '' }]
    }
    return []
  })
}

/** Plain text of the first paragraphs, for a card or a meta description. */
export function excerptOf(blocks, max = 200) {
  const text = blocks
    .filter((b) => b._type === 'block' && b.style === 'normal' && !b.listItem)
    .map((b) => b.children.map((c) => c.text).join(''))
    .join(' ')
    // Visual editing's markers off first: \s matches one of their characters,
    // and a description is never clicked to edit.
    .replace(HIDDEN, '')
    .replace(/\s+/g, ' ')
    .trim()
  return text.length > max ? `${text.slice(0, max).replace(/\s+\S*$/, '')}…` : text
}

/**
 * The query's result as the site reads it: settings.json, pages.json, every
 * blog with its body, and media.json. `keepStega` for the Pages tab; see
 * `clean` in property-query.mjs.
 */
export function shapeSite(result, { keepStega = false } = {}) {
  const raw = clean(result, undefined, { keepStega })
  if (!raw?.settings || !raw.pages?.length) throw new Error('no site settings or pages returned')

  // --- settings -----------------------------------------------------------
  // The footer as the live site lays it out: three columns, each a list of
  // groups, a group a heading (or none) and its links.
  const columns = (raw.settings.footer ?? []).map((column) =>
    (column.groups ?? []).map((group) => ({
      title: group.title || null,
      links: (group.links ?? [])
        .filter((link) => link?.name && link?.url)
        .map((link) => ({ name: link.name, url: link.url, newTab: Boolean(link.openInNewTab) })),
    })),
  )
  const groups = columns.flat()
  const links = groups.flatMap((group) => group.links)
  const find = (pattern) => links.find((link) => pattern.test(link.name))?.url ?? null
  const handedOver = groups
    .filter((group) => /handed over/i.test(group.title ?? ''))
    .flatMap((group) => group.links)
    .map((link) => slugOf(link.url ?? ''))
    .filter(Boolean)
  const settings = {
    siteName: raw.settings.siteName ?? 'SAAS Properties',
    twitterHandle: raw.settings.twitterHandle ?? null,
    salesGalleryAbuDhabi: find(/sales gallery abu ?dhabi/i),
    salesGalleryDubai: find(/sales gallery dubai/i),
    communityWebsite: find(/community management website/i),
    logoDownload: find(/logo/i),
    handedOver,
    // The new site's own settings (the sales line); null until published.
    siteContact: raw.siteContact ?? null,
    footer: {
      columns,
      privacyPolicy: raw.settings.privacyPolicy || null,
      termsAndConditions: raw.settings.termsAndConditions || null,
    },
  }

  // --- pages ----------------------------------------------------------------
  const pages = Object.fromEntries(
    raw.pages.map((page) => [
      page.path,
      {
        title: page.title,
        seo: {
          title: page.seoTitle ?? null,
          description: page.seoDescription ?? null,
          image: page.seoImage?.ref ? page.seoImage : null,
          noIndex: Boolean(page.noIndex),
        },
        hero: page.hero?.image?.ref ? page.hero.image : null,
      },
    ]),
  )
  const byPath = (path) => raw.pages.find((page) => page.path === path)
  const about = byPath('/about-us')
  const info = (path) => {
    const page = byPath(path)
    if (!page?.info) return null
    return { title: page.hero?.title ?? page.title, eyebrow: page.info.eyebrow ?? null, heading: page.info.title ?? null, hero: page.hero?.image?.ref ? page.hero.image : null, body: portableText(page.info.body) }
  }
  const contactPage = byPath('/contact-us')
  const faq = contactPage?.faq
  const pagesFile = {
    seo: pages,
    about: about && {
      title: about.hero?.title ?? 'About Us',
      hero: about.hero?.image?.ref ? about.hero.image : null,
      eyebrow: about.aboutOverview?.eyebrow ?? null,
      heading: about.aboutOverview?.title ?? null,
      body: portableText(about.aboutOverview?.body),
      image: about.aboutOverview?.image?.ref ? about.aboutOverview.image : null,
      gallery: {
        title: about.aboutGallery?.title ?? null,
        images: (about.aboutGallery?.images ?? []).filter((i) => i.image?.ref).map((i) => ({ title: i.title, ...i.image })),
      },
    },
    // The new site's own home and Our Projects pages; null until published.
    home: raw.home ?? null,
    projects: raw.projectsPage ?? null,
    // The new site's own Contact Us copy (hero, headings, form). Its details
    // and FAQ are the live page's: `contact` and `faq`.
    contactPage: raw.contactPage ?? null,
    privacy: info('/privacy-policy'),
    terms: info('/terms-and-conditions'),
    // The live site's Contact Us details and its two sales galleries, shared
    // with it: an edit there changes both sites. Shaped by lib/contact-page.
    contact: {
      details: contactPage?.contactDetails ?? null,
      galleries: contactPage?.contactLocations ?? null,
    },
    faq: faq && {
      eyebrow: faq.eyebrow ?? null,
      title: faq.title ?? 'Frequently Asked Questions',
      items: (faq.items ?? []).filter((item) => item.q && item.a),
    },
  }

  // --- media ----------------------------------------------------------------
  const blogs = raw.blogs.map((blog) => {
    const body = portableText(blog.body)
    return {
      slug: slugOf(blog.path),
      title: blog.title,
      date: blog.releaseDate ?? null,
      image: blog.image?.ref ? blog.image : null,
      seoTitle: blog.seoTitle ?? null,
      description: blog.seoDescription || excerptOf(body),
      seoImage: blog.seoImage?.ref ? blog.seoImage : null,
      schemaMarkup: blog.schemaMarkup?.trim() || null,
      body,
    }
  })
  const media = {
    blogs: blogs.map(({ body: _body, schemaMarkup: _schema, ...card }) => card),
    news: raw.news.map((item) => ({
      title: item.title,
      description: item.description ?? null,
      source: item.author ?? null,
      url: item.externalLink ?? null,
      date: item.releaseDate ?? null,
      image: item.image?.ref ? item.image : null,
    })),
  }

  return { settings, pages: pagesFile, blogs, media }
}
