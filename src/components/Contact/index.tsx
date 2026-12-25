import { useLayoutEffect, useMemo, useRef } from "react";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

import { useOptionalProperty } from "../../lib/property-context";
import { DEFAULT_PROPERTY } from "../../lib/properties";
import { projectNameFor } from "../../lib/lead";
import { BRAND, phoneLineOf, usePhoneLine } from "../../lib/content";
import { SocialGlyph } from "./SocialGlyph";
import { useMotionDisabled } from "../../lib/motion";

import "./styles.css";
import { InterestForm } from "./InterestForm";
import { FormPanel } from "../forms/PanelParts";

gsap.registerPlugin(ScrollTrigger);


/**
 * Everything in the "reach us" row. The number is in labels only (the buttons
 * are icons), so it is the plain one, without visual editing's markers.
 */
const channelsFor = (phone: ReturnType<typeof phoneLineOf>) => [
  {
    label: `Call ${phone.spoken}`,
    aria: `Call ${BRAND.name} on ${phone.spoken}`,
    href: `tel:+${phone.e164}`,
    icon: "phone" as const,
    newTab: false,
  },
  {
    label: "WhatsApp",
    aria: `Message ${BRAND.name} on WhatsApp`,
    href: `https://wa.me/${phone.whatsapp}`,
    icon: "whatsapp" as const,
    newTab: true,
  },
  ...BRAND.socials.map((social) => ({
    label: social.label,
    aria: `${BRAND.name} on ${social.label}`,
    href: social.href,
    icon: social.icon,
    newTab: true,
  })),
];

export function Contact({
  /**
   * What this form is attached to, carried into the enquiry so leads can be
   * told apart. The property page leaves it at the default; the home page
   * passes its own.
   */
  source,
}: {
  source?: string
} = {}) {
  // Outside a property page (the home page) it shows Reem Eleven's, as it
  // always has.
  const onPropertyPage = useOptionalProperty();
  const phone = usePhoneLine();
  const channels = useMemo(() => channelsFor(phone), [phone]);
  const property = onPropertyPage ?? DEFAULT_PROPERTY;
  // Salesforce files a lead under its project. The home page's form is about
  // no one property, so it sends none, as the live site's does.
  const projectName = onPropertyPage ? projectNameFor(onPropertyPage.slug) : "";
  const { contact } = property;
  const root = useRef<HTMLElement>(null);

  const reducedMotion = useMotionDisabled();

  useLayoutEffect(() => {
    if (reducedMotion) return;

    const ctx = gsap.context(() => {}, root);

    let cancelled = false;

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
            gsap.set(el, {
              visibility: "visible",
            });

            gsap.from(el, {
              opacity: 0,
              y: 40,
              duration: 1.2,
              ease: "power3.out",
              scrollTrigger: {
                trigger: el,
                start: "top 88%",
                once: true,
              },
            });
          });

        gsap.utils
          .toArray<HTMLElement>('[data-anim="img-overlay"]')
          .forEach((el) => {
            gsap.set(el, {
              visibility: "visible",
              yPercent: 0,
            });

            gsap.to(el, {
              yPercent: -101,
              duration: 1.4,
              ease: "expo.inOut",
              scrollTrigger: {
                trigger: el,
                start: "top 85%",
                once: true,
              },
            });
          });

        gsap.utils
          .toArray<HTMLElement>('[data-anim="img-parallax"]')
          .forEach((el) => {
            gsap.fromTo(
              el,
              {
                yPercent: -6,
                scale: 1.15,
              },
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
      id="contact"
      ref={root}
      className="full-bleed relative isolate overflow-hidden bg-bg py-24 lg:py-28"
      aria-labelledby="contact-heading"
    >
      {/* Background */}
      <div className="absolute inset-0 -z-10 overflow-hidden">
        <div
          data-anim="img-parallax"
          className="h-full w-full will-change-transform"
        >
          <img
            src={contact.image.src}
            alt={contact.image.alt}
            className="h-full w-full object-cover"
            loading="lazy"
            decoding="async"
          />
        </div>

        <div
          className="img-fade-y"
          style={
            {
              "--fade-scrim": 0.8,
              "--fade-edge": 0.97,
              "--fade-clear-start": "20%",
              "--fade-clear-end": "80%",
            } as React.CSSProperties
          }
        />

        <div
          data-anim="img-overlay"
          aria-hidden="true"
          className="ct-hide absolute inset-x-0 -top-[1%] h-[101%] bg-bg"
        />
      </div>

      <div className="mx-auto max-w-[1600px] px-5 md:px-[3.75rem]">
        <div className="grid gap-12 lg:grid-cols-12 lg:items-center lg:gap-16">
          {/* LEFT */}
          <div className="lg:col-span-5">
            <p data-anim="element" className="ct-hide eyebrow">
              {contact.caption}
            </p>

            <h2
              id="contact-heading"
              data-anim="element"
              className="ct-hide mt-4 font-display text-5xl italic leading-[0.95] text-text sm:text-6xl lg:text-7xl"
            >
              {contact.headingLines.map((line) => (
                <span key={line} className="block">
                  {line}
                </span>
              ))}
            </h2>

            <p
              data-anim="element"
              className="ct-hide mt-7 max-w-md text-base leading-relaxed tracking-[0.02em] text-muted"
            >
              {contact.body}
            </p>

            <div data-anim="element" className="ct-hide mt-10">
              <span
                className="block h-px w-12 bg-champagne/40"
                aria-hidden="true"
              />

              <a
                href={`mailto:${BRAND.email}`}
                className="mt-5 inline-block font-display text-lg italic text-text transition-colors duration-300 hover:text-champagne sm:text-xl"
              >
                {BRAND.email}
              </a>

              <p className="mt-2 text-[11px] uppercase tracking-[0.25em] text-muted">
                {property.place.name} · {property.place.detail}
              </p>
            </div>

            <ul
              data-anim="element"
              className="ct-hide mt-9 flex list-none flex-wrap gap-3 p-0"
            >
              {channels.map((channel) => (
                <li key={channel.icon}>
                  <a
                    href={channel.href}
                    {...(channel.newTab
                      ? {
                          target: "_blank",
                          rel: "noopener noreferrer",
                        }
                      : {})}
                    aria-label={channel.aria}
                    title={channel.label}
                    className="grid h-11 w-11 place-items-center rounded-full border border-white/35 text-text transition-colors duration-300 hover:border-champagne hover:bg-champagne hover:text-bg"
                  >
                    <SocialGlyph
                      icon={channel.icon}
                      className="h-[18px] w-[18px]"
                    />
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* FORM */}
          <div
            data-anim="element"
            className="ct-hide lg:col-span-6 lg:col-start-7"
          >
            {/* A panel because the form sits over a photograph and needs a
                ground to be read on — the same panel the Contact Us form
                sits in. */}
            <FormPanel>
              <InterestForm
                source={source ?? property.name}
                property={property}
                projectName={projectName}
              />
            </FormPanel>
          </div>
        </div>
      </div>
    </section>
  );
}
