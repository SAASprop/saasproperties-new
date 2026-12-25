import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { BRAND, ENQUIRE } from "../lib/content";
import { ArrowUpRight } from "lucide-react";
import { SaasLogo } from "./SaasLogo";
import { PropertiesPanel } from "./PropertiesPanel";
import { ProjectNav, type ProjectNavConfig } from "./ProjectNav";
import "./navbar.css";
import { useMotionDisabled } from "../lib/motion";
import { ROUTES } from "../lib/routes";
import { currentPath, navigate, scrollToId } from "../lib/router";
import { scrollPageTo } from "../lib/smooth-scroll";

/** One link in the bar: a label and the section id it scrolls to. */
export interface NavItem {
  label: string;
  id: string;
  /** Opens a panel on hover instead of only jumping. Currently one exists. */
  panel?: "properties";
  /**
   * Never light up as the active section. For an item that shares a section
   * with another — Leasing points at the enquiry form, which Contact Us owns —
   * so the bar cannot show two items lit at once.
   */
  noHighlight?: boolean;
  /**
   * Leaves the site: opens in a new tab and carries a small arrow, so nobody
   * clicks it expecting a section of this page. Leasing, which is handled on
   * Fedary.
   */
  href?: string;
  /**
   * The page `id` lives on, when it is not this one — About Us from the
   * Projects page goes back to the home page's #about.
   */
  to?: string;
  /**
   * The section of the site this page sits inside — Our Projects, on a
   * project page. Always lit, and announced as the current page.
   */
  current?: boolean;
  /** A page rather than a section of one: arrive at its top, not at `#id`. */
  page?: boolean;
}

/**
 * The bar, shared by every page.
 *
 * The link list is passed in rather than imported, because the pages point
 * their items at different places. Everything else — the scrolled state, the
 * travelling light, the active-section highlight, the mobile overlay — is
 * identical and so lives here once.
 *
 * A project page adds its section dock at the foot of the screen (see
 * ProjectNav): the site bar stays the same everywhere, and that page's own
 * sections live in the dock.
 */
export function Navbar({
  links,
  projectNav,
  contactTo,
}: {
  links: readonly NavItem[];
  /** The section dock, on a project page. */
  projectNav?: ProjectNavConfig;
  /**
   * The page Contact Us goes to, for a page with no enquiry section of its own.
   * Left out, Contact Us scrolls to this page's #contact, as it always has.
   */
  contactTo?: string;
}) {
  /** Contact Us, which the bar adds after the page's own items. */
  const contactItem: NavItem = contactTo
    ? { id: ENQUIRE.targetId, label: ENQUIRE.label, to: contactTo }
    : { id: ENQUIRE.targetId, label: ENQUIRE.label };
  const [activeId, setActiveId] = useState<string | undefined>(
    projectNav ? projectNav.links[0].id : links[0].id,
  );
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  /** Which drop panel is open on desktop, if any. */
  const [panel, setPanel] = useState<string | null>(null);
  /** Whether the panel is expanded inside the mobile overlay. */
  const [sheetOpen, setSheetOpen] = useState(false);
  /**
   * Closing is delayed; opening is not.
   *
   * Without the delay the panel shuts the instant the pointer crosses the gap
   * between the nav item and the plate below it, which on a diagonal path is
   * every time. 140ms is long enough to cross and short enough that it never
   * feels stuck open.
   */
  const closeTimer = useRef(0);
  const reducedMotion = useMotionDisabled();

  /** The pill, and the pool of light that travels inside it. */
  const pillRef = useRef<HTMLDivElement>(null);
  const lumeRef = useRef<HTMLSpanElement>(null);
  /**
   * A single reusable tween for the light's x. gsap.quickTo keeps one tween and
   * retargets it, rather than the alternative of starting a new one per
   * pointermove — at 120Hz that is a tween a frame, each fighting the last for
   * the same property. It also means the light lags the cursor by its own
   * duration, which is what reads as weight instead of as a sticker glued to
   * the pointer.
   */
  const moveTo = useRef<((value: number) => void) | null>(null);
  /** Whether the light has a position yet, so the first entry never slides in
   *  from the left edge. */
  const placed = useRef(false);

  useEffect(() => {
    const lume = lumeRef.current;
    if (!lume) return;
    moveTo.current = gsap.quickTo(lume, "x", {
      duration: reducedMotion ? 0 : 0.55,
      ease: "power3.out",
    });
    return () => {
      moveTo.current = null;
      placed.current = false;
      gsap.killTweensOf(lume);
    };
  }, [reducedMotion]);

  const onPillMove = (event: React.PointerEvent<HTMLDivElement>) => {
    const pill = pillRef.current;
    const lume = lumeRef.current;
    if (!pill || !lume) return;

    const x = event.clientX - pill.getBoundingClientRect().left;

    if (placed.current) {
      moveTo.current?.(x);
      return;
    }

    // First contact: put the light under the cursor before it is visible, so it
    // fades up in place rather than flying in from wherever it was left.
    placed.current = true;
    gsap.set(lume, { x });
    gsap.to(lume, {
      opacity: 1,
      duration: reducedMotion ? 0 : 0.45,
      ease: "power2.out",
    });
  };

  const openPanel = (name: string) => {
    window.clearTimeout(closeTimer.current);
    setPanel(name);
  };

  const closePanelSoon = () => {
    window.clearTimeout(closeTimer.current);
    closeTimer.current = window.setTimeout(() => setPanel(null), 140);
  };

  const closePanelNow = () => {
    window.clearTimeout(closeTimer.current);
    setPanel(null);
  };

  useEffect(() => () => window.clearTimeout(closeTimer.current), []);

  const onPillLeave = () => {
    const lume = lumeRef.current;
    if (!lume) return;
    placed.current = false;
    gsap.to(lume, {
      opacity: 0,
      duration: reducedMotion ? 0 : 0.4,
      ease: "power2.out",
    });
  };

  /**
   * Highlight whichever section the reader is currently in.
   *
   * Contact is included alongside the listed links so it lights the same way,
   * even though it is not part of NAV_LINKS.
   *
   * This resolves the sections on every pass rather than holding references to
   * them, which is what makes it correct on this page: everything below the hero
   * is a lazily-imported chunk mounted on idle, so when the navbar first runs,
   * none of these elements exist yet. The previous version looked them up once,
   * found nothing, and returned — leaving the highlight stuck on Overview for
   * the whole page. Re-querying costs six lookups per animation frame at most
   * and cannot go stale.
   *
   * The active section is the last one whose top edge has passed a reading line
   * 45% down the viewport. That rule needs no thresholds and behaves correctly
   * at both ends: above the first section nothing has passed, so the first stays
   * lit, and at the foot of the page the last section is the only candidate.
   */
  useEffect(() => {
    // On a project page the sections being tracked are the dock's; the
    // site bar's items all lead to other pages.
    const ids = projectNav
      ? [...projectNav.links.map(({ id }) => id), projectNav.cta.id]
      : [
          ...links
            .filter(({ noHighlight, href, to }) => !noHighlight && !href && !to)
            .map(({ id }) => id),
          // Only when the enquiry section is on this page.
          ...(contactTo ? [] : [ENQUIRE.targetId]),
        ];
    let frame = 0;

    const measure = () => {
      frame = 0;
      const line = window.innerHeight * 0.45;
      let current = ids[0];

      for (const id of ids) {
        const el = document.getElementById(id);
        if (!el) continue;
        if (el.getBoundingClientRect().top <= line) current = id;
      }

      setActiveId(current);
    };

    // Coalesced into a frame: scroll fires far more often than the highlight can
    // change, and the handler reads layout.
    const onScroll = () => {
      if (frame === 0) frame = window.requestAnimationFrame(measure);
    };

    measure();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });

    return () => {
      if (frame !== 0) window.cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [links, contactTo, projectNav]);

  /**
   * The bar steps out of the way on the way down and comes back on the way up.
   *
   * Going down, the reader is reading, and a 70px band across the top of every
   * photograph is only in the way. Going up is the gesture of someone looking
   * for somewhere to go, so any upward scroll brings it straight back.
   *
   * It never hides near the top, where it belongs to the hero, and never while
   * something in it is open or focused: a menu that slides away from under the
   * pointer, or a focused link scrolled off-screen, would both be lost.
   */
  const [hidden, setHidden] = useState(false);
  /** Whether keyboard focus is inside the bar, which pins it in view. */
  const focusInside = useRef(false);
  const holdOpen = menuOpen || panel !== null;

  useEffect(() => {
    let lastY = window.scrollY;
    let frame = 0;

    const measure = () => {
      frame = 0;
      const y = window.scrollY;
      const delta = y - lastY;
      lastY = y;

      setScrolled(y > 100);

      if (holdOpen || focusInside.current || y < 160) {
        setHidden(false);
        return;
      }
      // A few pixels either way is a trackpad settling, not a direction.
      if (delta > 6) setHidden(true);
      else if (delta < -6) setHidden(false);
    };

    const onScroll = () => {
      if (frame === 0) frame = window.requestAnimationFrame(measure);
    };

    measure();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      if (frame !== 0) window.cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
    };
  }, [holdOpen]);

  // Lock the page behind the mobile overlay.
  useEffect(() => {
    document.body.style.overflow = menuOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [menuOpen]);

  useEffect(() => {
    if (!menuOpen && !panel) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setMenuOpen(false);
      window.clearTimeout(closeTimer.current);
      setPanel(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [menuOpen, panel]);

  /**
   * The house mark. On the home page it returns to the top; from anywhere else
   * it goes home, which is what a brand mark is expected to do.
   */
  const toBrandHome = () => {
    setMenuOpen(false);
    if (currentPath() === ROUTES.home) {
      scrollPageTo(0, { immediate: reducedMotion });
      return;
    }
    navigate(ROUTES.home);
  };

  const scrollTo = (id: string) => {
    setMenuOpen(false);
    setSheetOpen(false);
    closePanelNow();
    // Via the router's helper: the target may be in the below-fold chunk, which
    // is mounted on idle, so it can be a few frames behind the press.
    scrollToId(id);
  };

  /** A bar item was pressed: its section here, or its section on its own page. */
  const go = (link: NavItem) => {
    if (link.to && currentPath() !== link.to) {
      setMenuOpen(false);
      setSheetOpen(false);
      closePanelNow();
      // Contact Us arrives at the top of its page, like any page visit; a
      // section item lands on its section.
      navigate(link.to, link.id === ENQUIRE.targetId || link.page ? {} : { hash: link.id });
      return;
    }
    scrollTo(link.id);
  };

  /** Close whatever is open as an external link opens its new tab. */
  const leave = () => {
    setMenuOpen(false);
    setSheetOpen(false);
    closePanelNow();
  };

  return (
    <>
      {/* The bar draws itself in as the page leaves the hero: it tightens
          against the top edge and a faint ground fades up behind it, so the pill
          keeps its contrast once content rather than the reel is underneath. */}
      <header
        data-hidden={hidden ? "true" : "false"}
        onFocus={(event) => {
          // Keyboard focus only. A mouse click focuses the button too, and
          // counting that would keep the bar pinned after every nav click.
          if (!(event.target as HTMLElement).matches(":focus-visible")) return;
          focusInside.current = true;
          setHidden(false);
        }}
        onBlur={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
            focusInside.current = false;
          }
        }}
        // Slid up by its own height rather than faded, so it reads as the bar
        // tucking away above the page rather than disappearing from it. The
        // ease is the page's own expo-out: quick to go, soft to land.
        className={`fixed inset-x-0 top-0 z-50 transition-[background-color,backdrop-filter,transform] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none ${
          hidden ? "-translate-y-full" : "translate-y-0"
        } ${scrolled ? "bg-bg/70 backdrop-blur-md" : "bg-transparent"}`}
      >
        {/* Same container as the hero's own content — max-w-[1600px] from the
            page shell, then the hero's 1.25rem/3.75rem gutters. Without this the
            header spans the full viewport and the logo sits left of the display
            type it should line up with. */}
        <nav
          className={`relative mx-auto flex max-w-[1600px] items-center justify-between gap-4 px-5 transition-[padding] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none md:px-[3.75rem] ${
            scrolled ? "py-3 sm:py-3.5" : "py-4 sm:py-6"
          }`}
        >
          {/* Left: the hamburger on a phone, then the house mark. The two sit
              together so the corner reads as one control group rather than a
              button marooned beside a logo. */}
          <div className="flex shrink-0 items-center gap-3 lg:gap-0">
            <button
              type="button"
              onClick={() => setMenuOpen((open) => !open)}
              className="grid h-11 w-11 place-items-center rounded-full border border-white/25 bg-surface/80 backdrop-blur-xl lg:hidden"
              aria-label={menuOpen ? "Close menu" : "Open menu"}
              aria-expanded={menuOpen}
            >
              <span className="relative block h-3 w-4">
                <span
                  className={`absolute left-0 block h-[1px] w-full bg-text transition-transform duration-300 ${
                    menuOpen ? "top-1/2 rotate-45" : "top-0"
                  }`}
                />
                <span
                  className={`absolute left-0 block h-[1px] w-full bg-text transition-transform duration-300 ${
                    menuOpen ? "top-1/2 -rotate-45" : "top-full"
                  }`}
                />
              </span>
            </button>

            <button
              type="button"
              onClick={toBrandHome}
              className="flex shrink-0 items-center"
              aria-label={
                currentPath() === ROUTES.home
                  ? `${BRAND.name} — back to the top`
                  : `${BRAND.name} — home`
              }
            >
              <SaasLogo className="h-7 w-auto text-text sm:h-9 md:h-10" aria-hidden="true" />
            </button>
          </div>

          <div
            ref={pillRef}
            onPointerMove={onPillMove}
            onPointerLeave={onPillLeave}
            className={`relative isolate hidden shrink-0 items-center gap-1 rounded-full border px-2 py-2 backdrop-blur-xl transition-[background-color,border-color,box-shadow] duration-500 ease-out lg:flex ${
              scrolled
                ? "border-white/15 bg-surface/90 shadow-[0_10px_40px_-12px_rgba(0,0,0,0.9)]"
                : "border-stroke bg-surface/70 shadow-none"
            }`}
          >
            {/* The light, inside its own clip. The pill used to do the
                clipping, but that also cut off the Properties popover — a
                dropdown has to escape its parent by definition. */}
            <span className="nav-lume-clip" aria-hidden="true">
              <span ref={lumeRef} className="nav-lume" />
            </span>

            {links.map((link) => {
              const lit =
                link.current || (!link.noHighlight && !projectNav && activeId === link.id);
              const opens = Boolean(link.panel);

              if (opens) {
                return (
                  <div
                    key={link.id}
                    className="nav-item-anchor"
                    onPointerEnter={() => openPanel(link.panel as string)}
                    onPointerLeave={closePanelSoon}
                  >
                    <button
                      type="button"
                      onClick={() => go(link)}
                      onFocus={() => openPanel(link.panel as string)}
                      aria-expanded={panel === link.panel}
                      aria-haspopup="true"
                      aria-current={link.current ? "page" : lit ? "true" : undefined}
                      // Lit while its own section is in view, and while its panel
                      // is open. Reading only the panel state left this the one
                      // item in the bar that never marked its section.
                      className={`rounded-full px-4 py-2 text-xs uppercase tracking-[0.2em] transition-colors duration-300 ${
                        lit || panel === link.panel ? "text-text" : "text-muted hover:text-text"
                      }`}
                    >
                      {link.label}
                    </button>

                    {/* Anchored to the item rather than to the bar, so it sits
                        directly under the word that opened it. Always rendered
                        and shown by attribute: mounting on hover would put the
                        thumbnails on the network at the one moment they cannot
                        afford to be late. */}
                    <div
                      className="nav-pop"
                      data-open={panel === link.panel ? "true" : "false"}
                    >
                      <PropertiesPanel variant="pop" onNavigate={closePanelNow} />
                    </div>
                  </div>
                );
              }

              if (link.href) {
                return (
                  <a
                    key={link.id}
                    href={link.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={leave}
                    className="group inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs uppercase tracking-[0.2em] text-muted transition-colors duration-300 hover:text-text"
                  >
                    {link.label}
                    <ArrowUpRight
                      size={11}
                      strokeWidth={1.5}
                      aria-hidden="true"
                      className="text-champagne/70 transition-transform duration-300 group-hover:-translate-y-px group-hover:translate-x-px"
                    />
                    <span className="sr-only"> (opens in a new tab)</span>
                  </a>
                );
              }

              return (
                <button
                  key={link.id}
                  type="button"
                  onClick={() => go(link)}
                  className={`rounded-full px-4 py-2 text-xs uppercase tracking-[0.2em] transition-colors duration-300 ${
                    lit ? "text-text" : "text-muted hover:text-text"
                  }`}
                  aria-current={link.current ? "page" : lit ? "true" : undefined}
                >
                  {link.label}
                </button>
              );
            })}
            <button
              type="button"
              onClick={() => go(contactItem)}
              // Styled as one more nav link rather than a button: same classes,
              // same active state, no arrow.
              className={`rounded-full px-4 py-2 text-xs uppercase tracking-[0.2em] transition-colors duration-300 ${
                !projectNav && activeId === ENQUIRE.targetId
                  ? "text-text"
                  : "text-muted hover:text-text"
              }`}
              aria-current={!projectNav && activeId === ENQUIRE.targetId ? "true" : undefined}
            >
              {ENQUIRE.label}
            </button>
          </div>

          {/* Right: the project's own mark, at both sizes, on a project page —
              the far edge of the bar, so the two marks bookend the row. On
              any other page there is no one project to name, and an empty span
              keeps the row's three-part balance so the pill stays centred. */}
          {projectNav ? (
            <button
              type="button"
              onClick={() => scrollTo(projectNav.links[0].id)}
              className="flex shrink-0 items-center"
              aria-label={`${projectNav.mark.alt} — jump to the overview`}
            >
              {/* Eager, not lazy: it is above the fold. */}
              <img
                src={projectNav.mark.src}
                alt=""
                aria-hidden="true"
                width={896}
                height={164}
                className="h-5 w-auto sm:h-6"
              />
            </button>
          ) : (
            <span className="h-5 w-11 shrink-0 sm:h-6 lg:w-0" aria-hidden="true" />
          )}
        </nav>
      </header>

      {projectNav && (
          <ProjectNav
            config={projectNav}
            activeId={activeId}
            muted={menuOpen}
            onSection={scrollTo}
          />
      )}

      {/*
        Always in the DOM, shown by CSS.

        Mounting and unmounting it needed framer-motion to animate the exit, and
        that library was one of two reasons the page's critical path carried an
        extra 130 kB. Held open or closed by an attribute instead: closed it is
        `visibility: hidden`, which takes the links out of the tab order as
        surely as unmounting did, and the fade is a plain transition.
      */}
      <div
        // Its own scroller: Lenis must leave the wheel to it.
        data-lenis-prevent
        className="nav-overlay fixed inset-0 z-40 overflow-y-auto overscroll-contain bg-bg lg:hidden"
        data-open={menuOpen ? "true" : "false"}
        aria-hidden={!menuOpen}
      >
            {/* min-h-full with justify-center centres the list when there is
                room and lets it grow and scroll when there is not — which is
                the case on any landscape phone. The top padding clears the bar,
                so the first link can never sit under the X that closes it.

                Same gutters as the nav itself: the links start on exactly the
                vertical of the button that opened them. */}
            <div className="flex min-h-full flex-col justify-center gap-1 px-5 pb-12 pt-28 md:px-[3.75rem]">
              {[...links, contactItem].map(
                (link) =>
                  link.panel ? (
                    // Properties expands in place rather than opening a second
                    // overlay: a menu that replaces a menu loses the visitor's
                    // place, and there is only one panel to show.
                    <div key={link.id}>
                      <button
                        type="button"
                        onClick={() => setSheetOpen((open) => !open)}
                        aria-expanded={sheetOpen}
                        className="flex w-full items-center justify-between gap-4 py-2 text-left font-display text-[clamp(1.75rem,6.5vh,2.25rem)] italic leading-tight text-text"
                      >
                        {link.label}
                        <span
                          aria-hidden="true"
                          className={`text-champagne transition-transform duration-300 ${
                            sheetOpen ? "rotate-45" : ""
                          }`}
                        >
                          +
                        </span>
                      </button>

                      {sheetOpen && (
                        <PropertiesPanel variant="sheet" onNavigate={() => setMenuOpen(false)} />
                      )}
                    </div>
                  ) : link.href ? (
                    <a
                      key={link.id}
                      href={link.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={leave}
                      className="flex items-center gap-3 py-2 text-left font-display text-[clamp(1.75rem,6.5vh,2.25rem)] italic leading-tight text-text"
                    >
                      {link.label}
                      <ArrowUpRight size={20} strokeWidth={1.25} aria-hidden="true" className="text-champagne" />
                      <span className="sr-only"> (opens in a new tab)</span>
                    </a>
                  ) : (
                    <button
                      key={link.id}
                      type="button"
                      onClick={() => go(link)}
                      // Sized against the viewport's height rather than a
                      // breakpoint: what runs out on a short screen is vertical
                      // room, and no width-based step can see that.
                      className="py-2 text-left font-display text-[clamp(1.75rem,6.5vh,2.25rem)] italic leading-tight text-text"
                    >
                      {link.label}
                    </button>
                  ),
              )}
        </div>
      </div>
    </>
  );
}
