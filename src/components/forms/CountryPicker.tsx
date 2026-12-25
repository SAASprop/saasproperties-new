import { useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { COUNTRIES, SUGGESTED_ISO, countryByIso, flagSrc, type Country } from './countries'
import { NOT_A_NATIONALITY } from './salesforce-nationality'
import './country-picker.css'

type Variant = 'dial' | 'country'

interface Option {
  /** Unique within the list: the same country can appear under Suggested and All. */
  key: string
  country: Country
}

interface Section {
  label: string | null
  options: Option[]
}

const SUGGESTED = SUGGESTED_ISO.map((iso) => countryByIso(iso)).filter((c): c is Country => Boolean(c))

/** Lower case, accents dropped — so "cote", "côte" and "Côte" all find Côte d’Ivoire. */
const fold = (s: string) =>
  s
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()

const INDEX = COUNTRIES.map((c) => ({
  country: c,
  name: fold(c.name),
  words: fold(c.name).split(/[\s\-–—’'().,]+/),
  extra: `${c.iso} ${c.dial.replace('+', '')} ${fold(c.terms ?? '')}`,
}))

/**
 * Search, best match first: the name starting with the query, then any word in
 * it starting with it, then it anywhere in the name, then codes and aliases —
 * "uae", "971", "ksa", "british".
 */
function search(query: string): Country[] {
  const q = fold(query.trim().replace(/^\+/, ''))
  if (!q) return []
  const rank = (e: (typeof INDEX)[number]) =>
    e.name.startsWith(q) ? 0
    : e.words.some((w) => w.startsWith(q)) ? 1
    : e.name.includes(q) ? 2
    : e.extra.split(' ').some((t) => t.startsWith(q)) ? 3
    : -1
  return INDEX.map((e) => ({ e, r: rank(e) }))
    .filter(({ r }) => r >= 0)
    .sort((a, b) => a.r - b.r)
    .map(({ e }) => e.country)
}

const LIST_MAX = 288
/** Rows kept in view below a field before the panel flips above it. */
const ROOM_BELOW = 340

/**
 * A country picker: the phone field's calling code, or a nationality.
 *
 * One component for both, so the two look and behave as one control. Closed,
 * the `dial` variant is a flag, a code and a chevron sized to sit beside the
 * number; the `country` variant is a field showing the chosen country. Open,
 * both are the same small panel — a search line, then Suggested (the markets
 * most enquiries come from) and the full list, each row a flag, the name and,
 * for calling codes, the code.
 *
 * Accessibility follows the WAI-ARIA combobox-with-listbox pattern. The trigger
 * is a button that opens the panel; the search field is the combobox, and the
 * active row is announced through aria-activedescendant, so focus stays in the
 * search while the arrows move through the list. Enter chooses, Escape closes
 * and returns focus to the trigger, Tab closes and moves on.
 *
 * On a touch screen the search is not focused on opening: the keyboard would
 * rise over the list the visitor opened to look at. One tap puts it there.
 *
 * Flags are separate small files (public/flags), and a row's flag is only
 * requested once that row scrolls into the panel — opening the list fetches
 * about ten, not two hundred and fifty.
 */
export function CountryPicker({
  id,
  variant,
  value,
  onChange,
  label,
  placeholder = 'Select',
  invalid = false,
  describedBy,
}: {
  id: string
  variant: Variant
  value: Country | null
  onChange: (country: Country) => void
  /** The accessible name — "Country code", "Nationality". */
  label: string
  /** Shown in the `country` variant before anything is chosen. */
  placeholder?: string
  invalid?: boolean
  describedBy?: string
}) {
  const uid = useId()
  const listId = `${uid}-list`
  const wrap = useRef<HTMLDivElement>(null)
  const trigger = useRef<HTMLButtonElement>(null)
  const input = useRef<HTMLInputElement>(null)
  const list = useRef<HTMLUListElement>(null)

  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [active, setActive] = useState(0)
  const [placement, setPlacement] = useState<'bottom' | 'top'>('bottom')
  const [listMax, setListMax] = useState(LIST_MAX)
  const [alignEnd, setAlignEnd] = useState(false)

  const sections: Section[] = useMemo(() => {
    // A nationality list leaves out the places that only have a calling code.
    const offered = (c: Country) => variant === 'dial' || !NOT_A_NATIONALITY.has(c.iso)
    if (query.trim()) {
      return [
        {
          label: null,
          options: search(query)
            .filter(offered)
            .map((c) => ({ key: `r-${c.iso}`, country: c })),
        },
      ]
    }
    return [
      { label: 'Suggested', options: SUGGESTED.map((c) => ({ key: `s-${c.iso}`, country: c })) },
      { label: 'All countries', options: COUNTRIES.filter(offered).map((c) => ({ key: `a-${c.iso}`, country: c })) },
    ]
  }, [query, variant])
  const flat = useMemo(() => sections.flatMap((s) => s.options), [sections])
  /** Where each section's rows start in `flat`, so a row knows its index without searching for it. */
  const starts = useMemo(() => {
    let n = 0
    return sections.map((s) => {
      const start = n
      n += s.options.length
      return start
    })
  }, [sections])
  const optionId = (key: string) => `${uid}-${key}`

  const close = (returnFocus: boolean) => {
    setOpen(false)
    setQuery('')
    if (returnFocus) trigger.current?.focus()
  }

  const choose = (country: Country) => {
    onChange(country)
    close(true)
  }

  const openPanel = (fromKeyboard: boolean) => {
    const box = trigger.current?.getBoundingClientRect()
    if (box) {
      // Below by default; above when a short screen or the foot of the page
      // leaves no room — the panel is never cut off by the edge.
      const below = window.innerHeight - box.bottom
      const above = box.top
      const up = below < ROOM_BELOW && above > below
      setPlacement(up ? 'top' : 'bottom')
      setListMax(Math.max(160, Math.min(LIST_MAX, (up ? above : below) - 96)))
      // The code picker's panel is wider than its trigger; near the right edge
      // it is anchored to the trigger's right instead of running off-screen.
      setAlignEnd(variant === 'dial' && box.left + 320 > window.innerWidth - 16)
    }
    const selected = value ? flat.findIndex((o) => o.country.iso === value.iso) : -1
    setActive(selected >= 0 ? selected : 0)
    setOpen(true)
    const typing = fromKeyboard || window.matchMedia('(hover: hover) and (pointer: fine)').matches
    requestAnimationFrame(() => (typing ? input.current : list.current)?.focus({ preventScroll: true }))
  }

  // Close on a press anywhere else.
  useEffect(() => {
    if (!open) return
    const onDown = (event: PointerEvent) => {
      if (wrap.current && !wrap.current.contains(event.target as Node)) close(false)
    }
    document.addEventListener('pointerdown', onDown)
    return () => document.removeEventListener('pointerdown', onDown)
  }, [open])

  // Keep the active row in view as the arrows move it.
  useLayoutEffect(() => {
    if (!open) return
    const key = flat[active]?.key
    if (!key) return
    document.getElementById(`${uid}-${key}`)?.scrollIntoView({ block: 'nearest' })
  }, [active, open, flat, uid])

  // Flags only for rows that are, or are about to be, on screen.
  useEffect(() => {
    const root = list.current
    if (!open || !root) return
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue
          const img = entry.target as HTMLImageElement
          if (img.dataset.src) {
            img.src = img.dataset.src
            delete img.dataset.src
          }
          observer.unobserve(img)
        }
      },
      { root, rootMargin: '120px 0px' },
    )
    root.querySelectorAll('img[data-src]').forEach((img) => observer.observe(img))
    return () => observer.disconnect()
  }, [open, sections])

  const onKey = (event: React.KeyboardEvent) => {
    const last = flat.length - 1
    const move = (to: number) => {
      event.preventDefault()
      setActive(Math.max(0, Math.min(last, to)))
    }
    switch (event.key) {
      case 'ArrowDown':
        return move(active + 1)
      case 'ArrowUp':
        return move(active - 1)
      case 'PageDown':
        return move(active + 8)
      case 'PageUp':
        return move(active - 8)
      case 'Enter': {
        event.preventDefault()
        const option = flat[active]
        if (option) choose(option.country)
        return
      }
      case 'Escape':
        event.preventDefault()
        event.stopPropagation()
        return close(true)
      case 'Tab':
        return close(false)
      default:
        // Typing while the list has focus (a touch screen, where the search was
        // not focused) goes to the search.
        if (event.target === list.current && event.key.length === 1) input.current?.focus()
    }
  }

  const flag = (country: Country, lazy: boolean) => (
    <img
      className="cpk-flag"
      alt=""
      width={21}
      height={14}
      decoding="async"
      {...(lazy ? { 'data-src': flagSrc(country.iso) } : { src: flagSrc(country.iso) })}
    />
  )

  return (
    <div ref={wrap} className="cpk" data-variant={variant} data-open={open ? 'true' : 'false'}>
      <button
        ref={trigger}
        id={id}
        type="button"
        className="cpk-trigger"
        data-invalid={invalid ? 'true' : 'false'}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={open ? listId : undefined}
        aria-label={value ? `${label}: ${value.name}${variant === 'dial' ? ` ${value.dial}` : ''}` : label}
        aria-describedby={describedBy}
        onClick={() => (open ? close(false) : openPanel(false))}
        onKeyDown={(event) => {
          if (!open && (event.key === 'ArrowDown' || event.key === 'ArrowUp')) {
            event.preventDefault()
            openPanel(true)
          }
        }}
      >
        {variant === 'dial' ? (
          <>
            {value && flag(value, false)}
            <span className="cpk-code">{value?.dial ?? '+'}</span>
          </>
        ) : value ? (
          <span className="cpk-value">
            {flag(value, false)}
            <span className="cpk-value-name">{value.name}</span>
          </span>
        ) : (
          <span className="cpk-placeholder">{placeholder}</span>
        )}
        <svg className="cpk-chevron" viewBox="0 0 12 12" aria-hidden="true">
          <path d="m3 4.5 3 3 3-3" fill="none" stroke="currentColor" strokeWidth="1.1" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>

      {open && (
        <div
          className="cpk-pop"
          data-placement={placement}
          data-align={alignEnd ? 'end' : 'start'}
          style={{ '--cpk-list-max': `${listMax}px` } as React.CSSProperties}
          onKeyDown={onKey}
        >
          <div className="cpk-search">
            <svg className="cpk-search-icon" viewBox="0 0 16 16" aria-hidden="true">
              <circle cx="7" cy="7" r="4.75" fill="none" stroke="currentColor" strokeWidth="1.1" />
              <path d="m10.5 10.5 3 3" fill="none" stroke="currentColor" strokeWidth="1.1" strokeLinecap="round" />
            </svg>
            <input
              ref={input}
              type="text"
              className="cpk-search-input"
              value={query}
              // A new search starts at its best match.
              onChange={(event) => {
                setQuery(event.target.value)
                setActive(0)
              }}
              placeholder={variant === 'dial' ? 'Country or code' : 'Search countries'}
              role="combobox"
              aria-label={`Search — ${label}`}
              aria-expanded="true"
              aria-controls={listId}
              aria-autocomplete="list"
              aria-activedescendant={flat[active] ? optionId(flat[active].key) : undefined}
              autoComplete="off"
              spellCheck={false}
            />
          </div>

          {/* A scroller inside the page: Lenis must leave the wheel to it. */}
          <ul
            ref={list}
            id={listId}
            role="listbox"
            aria-label={label}
            tabIndex={-1}
            className="cpk-list"
            data-lenis-prevent
          >
            {flat.length === 0 && (
              <li className="cpk-empty" role="presentation">
                No country matches “{query.trim()}”
              </li>
            )}
            {sections.map((section, i) => (
              <SectionRows
                key={section.label ?? 'results'}
                section={section}
                start={starts[i]}
                active={active}
                value={value}
                variant={variant}
                optionId={optionId}
                flag={flag}
                onHover={setActive}
                onChoose={choose}
              />
            ))}
          </ul>
        </div>
      )}
    </div>
  )
}

function SectionRows({
  section,
  start,
  active,
  value,
  variant,
  optionId,
  flag,
  onHover,
  onChoose,
}: {
  section: Section
  start: number
  active: number
  value: Country | null
  variant: Variant
  optionId: (key: string) => string
  flag: (country: Country, lazy: boolean) => React.ReactNode
  onHover: (index: number) => void
  onChoose: (country: Country) => void
}) {
  return (
    <>
      {section.label && (
        // A visual heading only: the options themselves carry everything a
        // screen reader needs.
        <li className="cpk-group" role="presentation" aria-hidden="true">
          {section.label}
        </li>
      )}
      {section.options.map((option, i) => {
        const index = start + i
        const selected = value?.iso === option.country.iso
        return (
          <li
            key={option.key}
            id={optionId(option.key)}
            role="option"
            aria-selected={selected}
            data-active={index === active ? 'true' : 'false'}
            className="cpk-option"
            onMouseMove={() => index !== active && onHover(index)}
            // Pointer down, not click: the search keeps focus until the choice
            // is made, so nothing flickers between the press and the release.
            onPointerDown={(event) => event.preventDefault()}
            onClick={() => onChoose(option.country)}
          >
            {flag(option.country, true)}
            <span className="cpk-name">{option.country.name}</span>
            {variant === 'dial' && <span className="cpk-dial">{option.country.dial}</span>}
            <svg className="cpk-check" viewBox="0 0 12 12" aria-hidden="true">
              <path d="m2.5 6.2 2.3 2.3 4.7-5" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </li>
        )
      })}
    </>
  )
}
