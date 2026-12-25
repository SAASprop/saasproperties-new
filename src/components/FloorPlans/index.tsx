import { useLayoutEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, Download, Maximize2 } from "lucide-react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import type { FloorPlan } from "../../lib/property";
import { useProperty } from "../../lib/property-context";
import { scrollToId } from "../../lib/router";
import {
  MediaLightbox,
  type LightboxMedia,
  type OpenOrigin,
} from "../MediaLightbox";
import { DocumentGate, type GatedDocument } from "../DocumentGate";
import { GallerySwitch } from "../Gallery/GallerySwitch";
import { originOf } from "../Gallery/origin";
import { useMotionDisabled } from "../../lib/motion";
import "./styles.css";

gsap.registerPlugin(ScrollTrigger);

/** Figures as the sheets print them: two decimals, thousands grouped. */
const area = (value: number) =>
  value.toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

const typeId = (label: string) => label.toLowerCase().replace(/\s+/g, "-");

/** The switch's own label: "2 Bed" for "2 Bedroom", so four types fit a phone. */
const shortType = (label: string) => label.replace(/\s*Bedrooms?$/i, " Bed");

/** "Unit 04", or the type itself when the sheet carries no unit number. */
const unitName = (plan: FloorPlan) =>
  plan.unit ? `Unit ${plan.unit}` : plan.label;

interface Figure {
  label: string;
  sqm: number;
  sqft: number | null;
  total?: boolean;
}

/** The sheet's own figures for one plan, in the order it prints them. */
function figuresOf(plan: FloorPlan): Figure[] {
  const figures: Figure[] = [];
  if (plan.unitSqm !== null)
    figures.push({
      label: "Unit area",
      sqm: plan.unitSqm,
      sqft: plan.unitSqft,
    });
  if (plan.balconySqm !== null)
    figures.push({
      label: "Balcony",
      sqm: plan.balconySqm,
      sqft: plan.balconySqft,
    });
  figures.push({
    label: "Total area",
    sqm: plan.totalSqm,
    sqft: plan.totalSqft,
    total: true,
  });
  return figures;
}

/**
 * Floor plans, read like a drawing set rather than a slideshow.
 *
 * A switch picks the unit type, a list beside it picks the unit, and the drawing
 * fills the stage on its own paper, large enough to read the room dimensions.
 * The figures beside it are transcribed from the same sheet. Pressing the
 * drawing opens it full screen, where the viewer pages through every plan.
 *
 * A property that publishes no floor-plan PDF has no plans, and the section is
 * then just its heading and the document buttons.
 */
export function FloorPlans() {
  const property = useProperty();
  const { floorPlans } = property;
  const { plans } = floorPlans;
  const root = useRef<HTMLElement>(null);
  const reducedMotion = useMotionDisabled();
  /** The document a visitor has asked for, and so the gate to show. */
  const [gated, setGated] = useState<GatedDocument | null>(null);

  /** The unit types, in the order the plans run (smallest first). */
  const types = useMemo(
    () =>
      [...new Set(plans.map((plan) => plan.label))].map((label) => ({
        id: typeId(label),
        label: shortType(label),
      })),
    [plans],
  );

  const [activeType, setActiveType] = useState(() => types[0]?.id ?? "");
  const [activeIndex, setActiveIndex] = useState(0);
  const [viewer, setViewer] = useState<{
    index: number;
    origin: OpenOrigin;
  } | null>(null);

  const inType = plans
    .map((plan, index) => ({ plan, index }))
    .filter(({ plan }) => typeId(plan.label) === activeType);
  const active: FloorPlan | undefined = plans[activeIndex] ?? plans[0];

  const selectType = (id: string) => {
    setActiveType(id);
    const first = plans.findIndex((plan) => typeId(plan.label) === id);
    if (first >= 0) setActiveIndex(first);
  };

  const viewerItems: LightboxMedia[] = plans.map((plan) => ({
    kind: "image",
    // The drawing, not the whole sheet: at screen height the sheet's captions
    // and key plan leave the drawing smaller than it is on the page. The full
    // sheets are in the floor-plan PDF.
    src: plan.drawing ?? plan.image,
    title: `${plan.label} · ${unitName(plan)} — ${area(plan.totalSqft)} sq ft`,
    alt: `${plan.label} floor plan, ${unitName(plan)}, ${property.name}`,
  }));

  useLayoutEffect(() => {
    if (reducedMotion) return;

    const ctx = gsap.context(() => {}, root);
    let cancelled = false;

    // As elsewhere on the page: these triggers are `once: true`, and one built
    // before the CSS lands or the webfont swaps measures against the wrong
    // layout and fires immediately, which a later refresh cannot undo.
    const layoutSettled = Promise.all([
      document.fonts.ready,
      new Promise<void>((resolve) =>
        requestAnimationFrame(() => requestAnimationFrame(() => resolve())),
      ),
    ]);

    void layoutSettled.then(() => {
      if (cancelled) return;
      ctx.add(() => {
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
      id="floor-plan"
      ref={root}
      className="bg-bg py-24 lg:py-16"
      aria-labelledby="floor-plan-heading"
    >
      <div className="mx-auto max-w-[1600px] px-5 md:px-[3.75rem]">
        {/* Header: heading left, intro in its own measure right. */}
        <div className="grid gap-8 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-5">
            <p data-anim="element" className="fp-hide eyebrow">
              {floorPlans.caption}
            </p>
            <h2
              id="floor-plan-heading"
              data-anim="element"
              className="fp-hide mt-4 font-display text-4xl italic leading-[1.05] text-text sm:text-5xl"
            >
              {floorPlans.heading}
            </h2>
          </div>

          <div className="lg:col-span-5 lg:col-start-8 lg:pt-3">
            <p
              data-anim="element"
              className="fp-hide text-base leading-relaxed tracking-[0.02em] text-muted"
            >
              {floorPlans.intro}
            </p>
          </div>
        </div>

        {active && (
          <div className="fp-layout mt-10 lg:mt-14">
            {/* Unit type. A property with one type has nothing to switch. */}
            {types.length > 1 && (
              <div data-anim="element" className="fp-hide fp-area-switch grid">
                <GallerySwitch
                  sets={types}
                  activeId={activeType}
                  onSelect={selectType}
                  className="fp-switch"
                />
              </div>
            )}

            {/* The stage: the drawing on its own paper. */}
            <div data-anim="element" className="fp-hide fp-area-stage">
              <button
                type="button"
                onClick={(event) =>
                  setViewer({ index: activeIndex, origin: originOf(event) })
                }
                className="fp-stage group"
                style={{ backgroundColor: active.paper }}
                aria-label={`Enlarge the ${active.label} floor plan, ${unitName(active)}`}
              >
                <AnimatePresence mode="popLayout" initial={false}>
                  <motion.img
                    key={active.image}
                    src={active.drawing ?? active.image}
                    alt={`${active.label} floor plan, ${unitName(active)}, ${property.name}`}
                    width={active.drawingSize?.[0]}
                    height={active.drawingSize?.[1]}
                    className="fp-drawing"
                    decoding="async"
                    loading="lazy"
                    draggable={false}
                    initial={
                      reducedMotion ? false : { opacity: 0, scale: 0.985 }
                    }
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{
                      opacity: 0,
                      transition: { duration: reducedMotion ? 0 : 0.3 },
                    }}
                    transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                  />
                </AnimatePresence>

                {/* Plate labels, set on the paper like a title block. */}
                <span
                  className="fp-plate-label left-5 top-4 sm:left-6 sm:top-5"
                  aria-hidden="true"
                >
                  {active.label}
                  <span className="opacity-50"> · {unitName(active)}</span>
                </span>
                <span
                  className="fp-plate-label bottom-4 right-5 flex items-center gap-2 opacity-60 transition-opacity duration-300 group-hover:opacity-100 sm:bottom-5 sm:right-6"
                  aria-hidden="true"
                >
                  Enlarge
                  <Maximize2 size={12} strokeWidth={1.5} />
                </span>
              </button>
            </div>

            {/* The units of that type, and the chosen one's figures. */}
            <div
              data-anim="element"
              className="fp-hide fp-area-units flex flex-col gap-8"
            >
              <div
                role="radiogroup"
                aria-label="Units"
                className="flex flex-col gap-2"
              >
                {inType.map(({ plan, index }) => {
                  const on = index === activeIndex;
                  return (
                    <button
                      key={plan.image}
                      type="button"
                      role="radio"
                      aria-checked={on}
                      onClick={() => setActiveIndex(index)}
                      className={`fp-unit ${on ? "fp-unit--on" : ""}`}
                    >
                      <span className="flex items-baseline justify-between gap-4">
                        <span className="font-display text-xl text-text sm:text-2xl">
                          {unitName(plan)}
                        </span>
                        <span className="text-sm tabular-nums text-text">
                          {area(plan.totalSqm)} m²
                        </span>
                      </span>
                      <span className="mt-1 flex items-baseline justify-between gap-4 text-[11px] uppercase tracking-[0.14em] text-muted">
                        <span>
                          {plan.baths} {plan.baths === 1 ? "bath" : "baths"}
                        </span>
                        <span className="tabular-nums">
                          {area(plan.totalSqft)} sq ft
                        </span>
                      </span>
                    </button>
                  );
                })}
              </div>

              <dl className="border-t border-stroke">
                {figuresOf(active).map((figure) => (
                  <div
                    key={figure.label}
                    className={`grid grid-cols-[1fr_auto_auto] items-baseline gap-x-5 border-b border-stroke py-3 ${
                      figure.total ? "text-text" : "text-muted"
                    }`}
                  >
                    <dt className="text-[11px] uppercase tracking-[0.14em]">
                      {figure.label}
                    </dt>
                    <dd className="m-0 text-right text-sm tabular-nums">
                      {area(figure.sqm)} m²
                    </dd>
                    <dd className="m-0 min-w-[6.5rem] text-right text-sm tabular-nums">
                      {figure.sqft !== null ? `${area(figure.sqft)} sq ft` : ""}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        )}

        {/* Documents and the standing disclaimer. */}
        <div
          className={`flex flex-col items-center gap-6 ${active ? "mt-12 lg:mt-14" : "mt-10 lg:mt-12"}`}
        >
          <div
            data-anim="element"
            className="fp-hide flex w-full max-w-xl flex-col gap-3 sm:flex-row"
          >
            {floorPlans.downloads.map((doc) =>
              doc.url ? (
                <button
                  key={doc.label}
                  type="button"
                  onClick={() =>
                    setGated({ label: doc.label, url: doc.url as string })
                  }
                  className="flex flex-1 items-center justify-center gap-2 whitespace-nowrap border border-champagne bg-champagne px-6 py-4 text-[11px] font-semibold uppercase tracking-[0.14em] text-bg transition-colors duration-300 hover:border-white hover:bg-white"
                >
                  {doc.label}
                  <Download size={14} strokeWidth={1.25} aria-hidden="true" />
                </button>
              ) : (
                // No file yet: send the visitor to the enquiry form rather than
                // hand them a link that would 404.
                <a
                  key={doc.label}
                  href={`#${property.cta.targetId}`}
                  // Through scrollToId rather than the bare hash: the page no
                  // longer smooth-scrolls hash links in CSS (see index.css).
                  onClick={(event) => {
                    event.preventDefault();
                    scrollToId(property.cta.targetId);
                  }}
                  className="flex flex-1 items-center justify-center gap-2 whitespace-nowrap border border-champagne/60 px-6 py-4 text-[11px] font-medium uppercase tracking-[0.14em] text-text transition-colors duration-300 hover:border-champagne hover:bg-champagne hover:text-bg"
                >
                  {doc.requestLabel}
                  <ArrowUpRight
                    size={14}
                    strokeWidth={1.25}
                    aria-hidden="true"
                  />
                </a>
              ),
            )}
          </div>

          {active && (
            <p className="max-w-md text-center text-[11px] leading-relaxed text-muted">
              {floorPlans.disclaimer}
            </p>
          )}
        </div>
      </div>

      {/* Both mount nothing until they are opened. */}
      <DocumentGate document={gated} onClose={() => setGated(null)} />

      <MediaLightbox
        items={viewerItems}
        index={viewer?.index ?? null}
        origin={viewer?.origin ?? null}
        onClose={() => setViewer(null)}
        onNavigate={(index) => {
          // Paging through the sheets full screen moves the page with it, so
          // closing lands on the plan last looked at.
          setViewer((open) => (open ? { ...open, index } : null));
          setActiveIndex(index);
          setActiveType(typeId(plans[index].label));
        }}
      />
    </section>
  );
}
