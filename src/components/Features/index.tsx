import { useLayoutEffect, useMemo, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useProperty } from "../../lib/property-context";
import { FeatureGlyph } from "../FeatureGlyph";
import { useMotionDisabled } from "../../lib/motion";
import { MediaLightbox, type LightboxMedia, type OpenOrigin } from "../MediaLightbox";
import { originOf } from "../Gallery/origin";
import "./styles.css";

gsap.registerPlugin(ScrollTrigger);

export function Features() {
  const property = useProperty();
  const { features } = property;
  const root = useRef<HTMLElement>(null);
  const reducedMotion = useMotionDisabled();
  const [viewer, setViewer] = useState<{ index: number; origin: OpenOrigin } | null>(null);
  const viewerItems = useMemo<LightboxMedia[]>(
    () =>
      features.items.map((item) => ({
        kind: "image",
        src: item.image.full,
        alt: item.image.alt,
        title: item.name,
      })),
    [features.items],
  );

  useLayoutEffect(() => {
    if (reducedMotion) return;

    const ctx = gsap.context(() => {}, root);
    let cancelled = false;

    // Same reason as the other sections: these triggers are `once: true`, and one
    // built before the CSS lands or the webfont swaps measures against the wrong
    // layout and fires immediately. A refresh cannot un-fire it.
    const layoutSettled = Promise.all([
      document.fonts.ready,
      new Promise<void>((resolve) =>
        requestAnimationFrame(() => requestAnimationFrame(() => resolve())),
      ),
    ]);

    void layoutSettled.then(() => {
      if (cancelled) return;
      ctx.add(() => {
        // Dark panel wipes upward off the background image.
        gsap.utils
          .toArray<HTMLElement>('[data-anim="img-overlay"]')
          .forEach((el) => {
            gsap.set(el, { visibility: "visible", yPercent: 0 });
            gsap.to(el, {
              yPercent: -101,
              duration: 1.4,
              ease: "expo.inOut",
              scrollTrigger: { trigger: el, start: "top 85%", once: true },
            });
          });

        // Background drifts against the scroll, held at a constant overscale so
        // the translate can never pull an edge into frame.
        gsap.utils
          .toArray<HTMLElement>('[data-anim="img-parallax"]')
          .forEach((el) => {
            gsap.fromTo(
              el,
              { yPercent: -6, scale: 1.15 },
              {
                yPercent: 6,
                ease: "none",
                scrollTrigger: {
                  trigger: root.current,
                  start: "top bottom",
                  end: "bottom top",
                  scrub: 1,
                },
              },
            );
          });

        // Intro copy fades up.
        gsap.utils
          .toArray<HTMLElement>('[data-anim="element"]')
          .forEach((el) => {
            gsap.set(el, { visibility: "visible" });
            gsap.from(el, {
              opacity: 0,
              y: 40,
              duration: 1.2,
              ease: "power3.out",
              scrollTrigger: { trigger: el, start: "top 88%", once: true },
            });
          });

        // Cards rise in, staggered. Batched per row rather than one trigger for
        // all twelve, so a card near the bottom of a tall grid still animates as
        // it arrives instead of having finished long before it is reached.
        ScrollTrigger.batch('[data-anim="stagger"]', {
          start: "top 92%",
          once: true,
          batchMax: 3,
          onEnter: (batch) => {
            gsap.set(batch, { visibility: "visible" });
            gsap.from(batch, {
              opacity: 0,
              y: 48,
              duration: 1,
              ease: "power3.out",
              stagger: 0.09,
            });
          },
        });

        ScrollTrigger.refresh();
      });
    });

    return () => {
      cancelled = true;
      ctx.revert();
    };
  }, [reducedMotion]);

  return (
    <section
      id="features"
      ref={root}
      className="full-bleed relative isolate overflow-hidden bg-bg py-24 lg:py-16"
      aria-label="Features"
    >
      {/* Full-bleed background. Sits behind everything via a negative z-index
          inside the section's own isolation, so it never escapes upward. */}
      <div className="absolute inset-0 -z-10 overflow-hidden">
        <div
          data-anim="img-parallax"
          className="h-full w-full will-change-transform"
        >
          <img
            src={features.image.src}
            alt={features.image.alt}
            className="h-full w-full object-cover"
            loading="lazy"
            decoding="async"
          />
        </div>
        {/* Darkens the plate to a faint presence behind the cards, so the
            photographs inside them are what catches the eye. Both ends resolve
            the whole way to the page's ground, so no bright strip meets the
            black section either side. */}
        <div
          className="img-fade-y"
          style={
            { "--fade-scrim": 0.8, "--fade-edge": 0.96 } as React.CSSProperties
          }
        />
        <div
          data-anim="img-overlay"
          className="ft-hide absolute inset-x-0 -top-[1%] h-[101%] bg-bg"
        />
      </div>

      <div className="mx-auto max-w-[1600px] px-5 md:px-[3.75rem]">
        {/* Header and intro */}
        <div className="grid gap-10 lg:grid-cols-12 lg:gap-8">
          <div className="lg:col-span-5">
            <p data-anim="element" className="ft-hide eyebrow">
              {features.caption}
            </p>
            <h2
              data-anim="element"
              className="ft-hide mt-4 font-display text-3xl uppercase leading-[1.1] tracking-[-0.02em] text-text sm:text-4xl lg:mt-6 lg:text-[2.75rem]"
            >
              {features.heading}
            </h2>
          </div>

          <div className="flex flex-col gap-6 lg:col-span-5 lg:col-start-8 lg:pt-2">
            {features.intro.map((paragraph) => (
              <p
                key={paragraph}
                data-anim="element"
                className="ft-hide text-base leading-relaxed tracking-[0.02em] text-muted"
              >
                {paragraph}
              </p>
            ))}
          </div>
        </div>

        {/* Cards: one up on a phone, two from a tablet to a small laptop, three on a
            desktop.
            Each is a wide dark tile with a photograph of the amenity filling
            its right side and fading into the dark on the left, where the
            champagne glyph, the name and a one-line tagline sit. Pressing a
            card opens its photograph full screen. Pictures and taglines come from
            lib/amenity-art. */}
        <ul className="mt-14 grid list-none grid-cols-1 gap-4 p-0 md:grid-cols-2 lg:mt-12 xl:grid-cols-3 xl:gap-6">
          {features.items.map((item, index) => (
            <li key={item.name} data-anim="stagger" className="ft-hide">
              <button
                type="button"
                onClick={(event) => setViewer({ index, origin: originOf(event) })}
                aria-label={`${item.name}: view photo`}
                className="group relative flex aspect-[3/1] w-full items-center overflow-hidden rounded-[14px] bg-bg text-left shadow-[0_24px_48px_-28px_rgba(0,0,0,0.8)] ring-1 ring-inset ring-white/15 transition-shadow duration-500 hover:ring-white/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-champagne sm:aspect-[3.3/1] md:aspect-[2.8/1] lg:aspect-[3.3/1]"
              >
                {/* The photograph, held to the right. */}
                <img
                  src={item.image.src}
                  alt=""
                  loading="lazy"
                  decoding="async"
                  style={{ objectPosition: item.image.focus }}
                  className="absolute inset-y-0 right-0 h-full w-[68%] object-cover transition-transform duration-[1.2s] ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.05]"
                />
                {/* Fades the photograph into the tile from the left, and
                    shades it a little overall. */}
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-[linear-gradient(90deg,hsl(var(--bg))_0%,hsl(var(--bg))_34%,hsl(var(--bg)/0.9)_50%,hsl(var(--bg)/0.5)_70%,hsl(var(--bg)/0.15)_100%)]"
                />

                <span className="relative z-10 flex w-full items-center gap-4 pl-5 pr-4 sm:gap-5 sm:pl-6 sm:pr-5">
                  <FeatureGlyph
                    icon={item.icon}
                    className="h-9 w-9 shrink-0 text-champagne sm:h-10 sm:w-10"
                  />
                  <span className="min-w-0 max-w-[64%] flex-1 md:max-w-[68%] xl:max-w-[62%]">
                    <h3 className="m-0 font-display text-[1.3rem] font-medium not-italic leading-[1.15] text-text [text-shadow:0_1px_12px_rgba(0,0,0,0.6)] [text-wrap:balance] sm:text-[1.4rem] md:text-[1.25rem] lg:text-[1.4rem]">
                      {item.title}
                    </h3>
                    <span className="mt-1.5 block text-[0.8125rem] leading-snug text-text/70 [text-shadow:0_1px_8px_rgba(0,0,0,0.6)]">
                      {item.tagline}
                    </span>
                  </span>
                </span>
              </button>
            </li>
          ))}
        </ul>

        <MediaLightbox
          items={viewerItems}
          index={viewer?.index ?? null}
          origin={viewer?.origin ?? null}
          onClose={() => setViewer(null)}
          onNavigate={(index) => setViewer((open) => (open ? { ...open, index } : null))}
        />
      </div>
    </section>
  );
}
