import { useLayoutEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import type { Media } from "../../lib/property";
import { PropertyMedia } from "../PropertyMedia";
import { Link } from "../Link";
import { useRevealed } from "../../lib/reveal";
import { useMotionDisabled } from "../../lib/motion";
import { splitMarkers } from "../../lib/stega";
import { Marked } from "../Marked";
import "./hero-v3.css";

// Both plugins ship free in gsap 3.13+, so no Club install step is involved.
gsap.registerPlugin(ScrollTrigger, SplitText);

/**
 * Everything the hero needs to render. Every page supplies this shape: the
 * property page from its property, the home page from lib/company, the inner pages from
 * their own content.
 */
export interface HeroContent {
  /**
   * `full` is the landing hero — a whole screen, a scroll cue. `page` is the
   * inner-page hero for Our Projects, and for About Us and Contact Us when they
   * become pages: the same scrim, meta line, rule, type and entrance, at about
   * two-thirds of the height, with a breadcrumb in place of the eyebrow and no
   * cue, because the content starts in view below it. One family, so moving
   * between pages feels like one site rather than several templates.
   */
  variant?: "full" | "page";
  /**
   * Shown in place of the eyebrow on an inner page. The last entry is the page
   * itself and is not a link.
   */
  breadcrumb?: readonly { label: string; to?: string }[];
  eyebrow: string;
  place: { name: string; detail: string };
  /** Stacked, one line per entry. Two short words is the design intent. */
  displayLines: readonly string[];
  /** The accessible name of the section, and the standfirst above the summary. */
  name: string;
  /**
   * Set false where `name` would only restate the display lines. On the property
   * page "Reem Eleven" under "REEM / ELEVEN" reads as a subtitle because the
   * title is split across two lines; on the home page the same line under "SAAS
   * / PROPERTIES" just reads as the words printed twice.
   */
  standfirst?: boolean;
  summary: string;
  /** The landing hero's cue. An inner page leaves it out. */
  scrollHint?: string;
  media: Media;
}

export function ScrollStoryV3({ content }: { content: HeroContent }) {
  const root = useRef<HTMLElement>(null);
  const revealed = useRevealed();
  const reducedMotion = useMotionDisabled();
  // The name's lines, with any visual-editing markers held apart from the
  // letters the intro splits (see lib/live). There are none outside the
  // Studio's Pages tab.
  const titleLines = content.displayLines.map(splitMarkers);
  const titleMarkers = titleLines.some((line) => line.markers);

  useLayoutEffect(() => {
    // Reduced motion gets the settled frame; the stylesheet pins the final state
    // so there is nothing to animate and no ScrollTrigger to install.
    if (reducedMotion) return;
    // Held until the page starts fading in, or the intro plays behind the sheet.
    if (!revealed) return;

    const ctx = gsap.context(() => {
      const titleSplit = new SplitText('[data-hero="title"]', {
        type: "chars",
        charsClass: "v3-char",
        mask: "chars",
        // Visual editing's markers (see lib/live): kept whole, not split.
        ignore: "[data-stega]",
      });

      // The home page renders no standfirst (see `standfirst` in HeroContent),
      // so this can legitimately match nothing. Guarded rather than left to
      // resolve empty: SplitText survives that, but the tween below then warns
      // "GSAP target not found" on every load.
      const standfirstEl = root.current?.querySelector('[data-hero="standfirst"]');
      const standfirstWords = standfirstEl
        ? new SplitText(standfirstEl, { type: "words", wordsClass: "v3-word", ignore: "[data-stega]" })
        : null;

      gsap.set(titleSplit.chars, { yPercent: 100 });
      if (standfirstWords) {
        gsap.set(standfirstWords.words, { opacity: 0, y: 30, rotationX: -45 });
      }
      gsap.set('[data-hero="body"]', { opacity: 0, y: 40 });
      const cue = root.current?.querySelector('[data-hero="scroll"]');
      if (cue) gsap.set(cue, { opacity: 0, y: 20 });
      gsap.set('[data-hero="meta"]', { opacity: 0, y: -20 });

      // Offsets pulled in across the board. The sequence is unchanged — title,
      // standfirst, body, then the meta row and the cue — but it used to run
      // over 2.7s, and the body paragraph, which is the largest text on screen
      // and so what Chrome measures as the Largest Contentful Paint, did not
      // begin to appear until 1.2s in. On a phone that landed on top of the
      // script cost and put LCP past four seconds. The whole entrance now
      // resolves in about half the time and still reads as choreography.
      const intro = gsap
        .timeline({ defaults: { ease: "power3.out" } })
        .to(
          titleSplit.chars,
          { yPercent: 0, duration: 1.1, stagger: { each: 0.045 } },
          0.05,
        );

      if (standfirstWords) {
        intro.to(
          standfirstWords.words,
          { opacity: 1, y: 0, rotationX: 0, duration: 0.8, stagger: 0.025 },
          0.35,
        );
      }

      intro
        .to('[data-hero="body"]', { opacity: 1, y: 0, duration: 0.75 }, 0.5)
        .to('[data-hero="meta"]', { opacity: 1, y: 0, duration: 0.7 }, 0.8);
      if (cue) intro.to(cue, { opacity: 1, y: 0, duration: 0.7 }, 0.95);

      // The cue is an instruction, so it stops once it has been followed.
      // A toggled attribute rather than a tween: the sweep is a CSS animation
      // and this only has to tell it to stand down, which also means the state
      // survives a reduced-motion revert without GSAP holding the value.
      ScrollTrigger.create({
        trigger: root.current,
        start: "top+=80 top",
        onEnter: () =>
          root.current
            ?.querySelector('[data-hero="scroll"]')
            ?.setAttribute("data-taken", "true"),
        onLeaveBack: () =>
          root.current
            ?.querySelector('[data-hero="scroll"]')
            ?.removeAttribute("data-taken"),
      });

      // Scroll parallax. Values are written with gsap.set rather than a
      // zero-duration gsap.to, which would allocate a throwaway tween on every
      // scroll frame.
      ScrollTrigger.create({
        trigger: root.current,
        start: "top top",
        end: "bottom top",
        scrub: 1,
        onUpdate: ({ progress }) => {
          // The reel pushes in as the page leaves it. 1.35 rather than the
          // 1.1 it was: at a tenth the zoom read as drift rather than as a
          // move, and it also has to out-cover the 30% downward drift — the
          // frame is translated by 30% of its own height, so without enough
          // scale the top of it would pull away from the top of the hero. At
          // 1.35 there is 17.5% of overhang on each edge.
          gsap.set('[data-hero="img"]', {
            yPercent: progress * 30,
            scale: 1 + progress * 0.35,
          });
          gsap.set('[data-hero="title"]', {
            yPercent: progress * -50,
            opacity: 1 - progress,
          });
          gsap.set('[data-hero="content"]', {
            yPercent: progress * -30,
            opacity: 1 - progress * 1.5,
          });
        },
      });

      return () => {
        titleSplit.revert();
        standfirstWords?.revert();
      };
    }, root);

    return () => ctx.revert();
  }, [revealed, reducedMotion]);

  return (
    <section
      // No id: the Overview section below owns #overview, so the nav link lands
      // on the copy rather than on the hero the visitor is already looking at.
      ref={root}
      className="hero-v3 full-bleed"
      data-variant={content.variant ?? "full"}
      aria-label={`${content.name} — hero`}
    >
      <div data-hero="bg" className="hero-v3__bg">
        <div data-hero="img" className="hero-v3__bg-inner">
          <PropertyMedia
            media={content.media}
            active
            className="hero-v3__media"
          />
        </div>
      </div>
      <div className="hero-v3__scrim" />
      {/* Closes the bottom edge onto the ground the next section is painted in.
          Sits above the scrim and below the copy. */}
      <div className="hero-v3__seal" aria-hidden="true" />

      <div className="hero-v3__inner">
        <div data-hero="meta" className="hero-v3__meta">
          {content.breadcrumb ? (
            <nav aria-label="Breadcrumb">
              <ol className="hero-v3__crumbs">
                {content.breadcrumb.map((crumb, i) => (
                  <li key={crumb.label}>
                    {crumb.to ? (
                      <Link to={crumb.to} className="hero-v3__crumb-link">
                        {crumb.label}
                      </Link>
                    ) : (
                      <span aria-current={i === content.breadcrumb!.length - 1 ? "page" : undefined}>
                        {crumb.label}
                      </span>
                    )}
                  </li>
                ))}
              </ol>
            </nav>
          ) : (
            <span>{content.eyebrow}</span>
          )}
          <span>
            {content.place.name} · {content.place.detail}
          </span>
        </div>

        <div className="hero-v3__heading">
          {/* Stacked lines, each its own block so SplitText masks the letters
              per line rather than treating the name as one run. */}
          {/* Restored. It had been commented out, which left the page with no
              <h1> at all — an SEO and accessibility fault, and the reason the
              display name did not render. The home page needs it outright: its
              whole job is to say SAAS Properties. */}
          <h1
            // Keyed by the name: the intro splits it into letters, so a new
            // name (typed in the Studio's live preview) gets a fresh element
            // rather than React patching one GSAP has rebuilt.
            key={titleLines.map((line) => line.text + line.markers).join("|")}
            data-hero="title"
            className="hero-v3__title"
            // In the Studio's Pages tab, outline the whole name for editing.
            data-sanity-edit-target={titleMarkers ? "" : undefined}
          >
            {titleLines.map((line, index) => (
              <span key={line.text} className="hero-v3__title-line">
                {line.text}
                {line.markers && <span data-stega>{line.markers}</span>}
                {/* Invisible — the lines are blocks — but it keeps the
                    accessible name and the indexed text reading as words rather
                    than as "SAASProperties". */}
                {index < content.displayLines.length - 1 ? ' ' : ''}
              </span>
            ))}
          </h1>

          <div data-hero="content" className="hero-v3__right">
            <div>
              {content.standfirst !== false && (
                <p key={content.name} data-hero="standfirst" className="hero-v3__standfirst">
                  <Marked value={content.name} />
                </p>
              )}
              <p data-hero="body" className="hero-v3__body">
                {content.summary}
              </p>
            </div>
            {content.scrollHint && (
            <div data-hero="scroll" className="hero-v3__scroll">
              {content.scrollHint}
              {/* The travelling rule, which is the part that reads as an
                  instruction. Its own element rather than a pseudo on the
                  parent, so the sweep can be clipped to it without also
                  clipping the words. */}
              <span className="hero-v3__scroll-rail" aria-hidden="true">
                <span className="hero-v3__scroll-glint" />
              </span>
            </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
