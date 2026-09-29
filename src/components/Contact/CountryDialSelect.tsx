import { useEffect, useRef, useState } from "react";
import { COUNTRIES, type Country } from "./countries";
import { FLAGS, type FlagIso } from "./flags";

/**
 * The dialling-code picker: a flag and a code, opening a searchable list.
 *
 * Lifted out of the Register Your Interest form so the Contact Us page's form
 * uses the same control rather than a second one — the markup and classes are
 * the ones that form always had.
 *
 * `hideLabel` is for a form that labels the whole phone row itself: the picker
 * keeps an accessible name but drops its own visible "Country" caption.
 */
export function CountryDialSelect({
  id,
  value,
  onChange,
  label = "Country",
  hideLabel = false,
  invalid = false,
}: {
  id: string;
  value: Country;
  onChange: (country: Country) => void;
  label?: string;
  hideLabel?: boolean;
  /** Draws the underline in the error state along with the number beside it. */
  invalid?: boolean;
}) {
  const wrap = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");

  // Close on a press outside, or on Escape.
  useEffect(() => {
    if (!open) return;
    const onDown = (event: MouseEvent) => {
      if (wrap.current && !wrap.current.contains(event.target as Node)) {
        setOpen(false);
        setSearch("");
      }
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
        setSearch("");
      }
    };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const choose = (country: Country) => {
    onChange(country);
    setOpen(false);
    setSearch("");
  };

  const query = search.trim().toLowerCase();
  const filtered = COUNTRIES.filter(
    (country) =>
      !query ||
      country.name.toLowerCase().includes(query) ||
      country.iso.toLowerCase().includes(query) ||
      country.dial.includes(query),
  );

  return (
    <div ref={wrap} className="relative shrink-0">
      <label
        htmlFor={id}
        className={
          hideLabel
            ? "sr-only"
            : "block pt-8 text-[10px] uppercase tracking-[0.25em] text-muted"
        }
      >
        {label}
      </label>

      <button
        id={id}
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={`${label}: ${value.name} ${value.dial}`}
        onClick={() => setOpen((current) => !current)}
        className={`mt-1 flex h-[42px] w-[8.5rem] items-center border-0 border-b bg-transparent pb-3 text-left outline-none transition-colors duration-300 hover:border-champagne/60 focus:border-champagne/60 sm:w-[10rem] ${
          invalid ? "border-[hsl(var(--ct-error,6_62%_64%))]" : "border-stroke"
        }`}
      >
        <span
          className="flex h-4 w-6 shrink-0 items-center justify-center overflow-hidden rounded-[2px] shadow-[0_0_0_1px_rgba(255,255,255,0.12)]"
          aria-hidden="true"
        >
          <img
            src={FLAGS[value.iso as FlagIso]}
            alt=""
            width={20}
            height={15}
            className="block h-full w-full object-cover"
          />
        </span>

        <span className="mx-3 h-4 w-px bg-white/10" aria-hidden="true" />

        <span className="min-w-[3.25rem] text-sm tracking-[0.04em] text-text">{value.dial}</span>

        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.25"
          strokeLinecap="round"
          strokeLinejoin="round"
          className={`ml-auto h-3.5 w-3.5 shrink-0 text-muted transition-transform duration-300 ${
            open ? "rotate-180" : ""
          }`}
          aria-hidden="true"
        >
          <path d="m6 9 6 6 6-6" />
        </svg>
      </button>

      {open && (
        <div className="absolute bottom-full left-0 z-50 mb-3 w-[18rem] overflow-hidden border border-champagne/20 bg-surface/95 shadow-2xl backdrop-blur-xl sm:w-[21rem]">
          <div className="border-b border-stroke p-3">
            <div className="flex items-center border border-white/10 bg-white/[0.025] px-3 transition-colors focus-within:border-champagne/30">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.4"
                strokeLinecap="round"
                className="mr-2.5 h-3.5 w-3.5 shrink-0 text-muted"
                aria-hidden="true"
              >
                <circle cx="11" cy="11" r="6.5" />
                <path d="m16 16 4 4" />
              </svg>
              <input
                autoFocus
                type="search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search country"
                aria-label="Search countries"
                className="w-full border-0 bg-transparent py-2.5 font-sans text-[11px] uppercase tracking-[0.12em] text-text outline-none placeholder:text-muted"
              />
            </div>
          </div>

          {/* A scroller inside the page: Lenis must leave the wheel to it. */}
          <div data-lenis-prevent className="max-h-64 overflow-y-auto py-1" role="listbox" aria-label={label}>
            {filtered.length > 0 ? (
              filtered.map((country) => {
                const selected = country.iso === value.iso;
                return (
                  <button
                    key={country.iso}
                    type="button"
                    role="option"
                    aria-selected={selected}
                    onClick={() => choose(country)}
                    className={`group flex w-full items-center px-4 py-3 text-left transition-colors duration-200 ${
                      selected ? "bg-champagne/10" : "hover:bg-white/[0.045]"
                    }`}
                  >
                    <span
                      className="flex h-4 w-6 shrink-0 items-center justify-center overflow-hidden rounded-[2px] shadow-[0_0_0_1px_rgba(255,255,255,0.10)]"
                      aria-hidden="true"
                    >
                      <img
                        src={FLAGS[country.iso as FlagIso]}
                        alt=""
                        width={20}
                        height={15}
                        loading="lazy"
                        decoding="async"
                        className="block h-full w-full object-cover"
                      />
                    </span>

                    <span className="ml-4 min-w-0 flex-1">
                      <span className="block truncate text-[10px] uppercase tracking-[0.14em] text-text">
                        {country.name}
                      </span>
                      <span className="mt-1 block font-display text-xs tracking-[0.04em] text-muted">
                        {country.dial}
                      </span>
                    </span>

                    <span
                      className={`ml-3 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border transition-all duration-200 ${
                        selected ? "border-champagne/60 bg-champagne/10" : "border-transparent"
                      }`}
                      aria-hidden="true"
                    >
                      {selected && (
                        <svg
                          viewBox="0 0 12 12"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="1.3"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          className="h-2.5 w-2.5 text-champagne"
                        >
                          <path d="m2.5 6 2.2 2.2L9.5 3.5" />
                        </svg>
                      )}
                    </span>
                  </button>
                );
              })
            ) : (
              <p className="px-4 py-8 text-center text-xs text-muted">No countries found</p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
