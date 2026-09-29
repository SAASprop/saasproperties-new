import { useId, useRef, useState } from 'react'
import gsap from 'gsap'
import { ArrowUpRight } from 'lucide-react'
import { CONTACT_PAGE } from '../../lib/contact-page'
import { scrollToId } from '../../lib/router'
import { useSectionReveal } from '../../lib/useSectionReveal'
import './styles.css'

const { faq } = CONTACT_PAGE

/**
 * Frequently Asked Questions.
 *
 * An accordion on hairlines, with the "can't find it?" route set beside it
 * rather than below, so the way to a person is visible from every question.
 *
 * Each item is a heading holding a button, with its answer in a labelled
 * region — the WAI-ARIA accordion pattern. Several can be open at once. The
 * arrow keys move between questions, and Home and End jump to the first and
 * last. A closed answer is `inert`, so a link inside it cannot be tabbed to
 * while it is invisible.
 *
 * The open and close is CSS alone: the panel's grid row eases between 0fr and
 * 1fr, which animates to the content's real height with nothing measured.
 */
export function Faq() {
  const root = useRef<HTMLElement>(null)
  const uid = useId()
  const [open, setOpen] = useState<Set<number>>(() => new Set([0]))

  useSectionReveal(root, (section) => {
    gsap.utils.toArray<HTMLElement>('[data-cp="rise"]', section).forEach((el, i) => {
      gsap.set(el, { visibility: 'visible' })
      gsap.from(el, {
        opacity: 0,
        y: 24,
        duration: 1,
        delay: (i % 4) * 0.06,
        ease: 'power3.out',
        scrollTrigger: { trigger: el, start: 'top 92%', once: true },
      })
    })
  })

  const toggle = (i: number) =>
    setOpen((current) => {
      const next = new Set(current)
      if (next.has(i)) next.delete(i)
      else next.add(i)
      return next
    })

  const onKey = (event: React.KeyboardEvent<HTMLButtonElement>, i: number) => {
    const buttons = root.current?.querySelectorAll<HTMLButtonElement>('.cp-faq-q')
    if (!buttons?.length) return
    const last = buttons.length - 1
    const to =
      event.key === 'ArrowDown' ? (i === last ? 0 : i + 1)
      : event.key === 'ArrowUp' ? (i === 0 ? last : i - 1)
      : event.key === 'Home' ? 0
      : event.key === 'End' ? last
      : null
    if (to === null) return
    event.preventDefault()
    buttons[to].focus()
  }

  return (
    <section id="faq" ref={root} className="cp-section cp-faq" aria-labelledby="cp-faq-heading">
      <div className="mx-auto max-w-[1600px] px-5 md:px-[3.75rem]">
        <div className="cp-faq-grid">
          <div className="cp-faq-aside">
            <p data-cp="rise" className="cp-hide eyebrow">
              {faq.caption}
            </p>
            <h2 id="cp-faq-heading" data-cp="rise" className="cp-hide cp-heading font-display">
              {faq.heading}
            </h2>

            <div data-cp="rise" className="cp-hide cp-faq-help">
              <h3 className="cp-faq-help-title font-display">{faq.asideHeading}</h3>
              <p className="cp-intro">
                <button type="button" className="cp-inline-link" onClick={() => scrollToId('contact')}>
                  {faq.aside.ask}
                </button>
                {faq.aside.middle}
                <button type="button" className="cp-inline-link" onClick={() => scrollToId('contact-details')}>
                  {faq.aside.details}
                </button>
                {faq.aside.end}
              </p>
            </div>
          </div>

          <div className="cp-faq-list">
            {faq.items.map((item, i) => {
              const isOpen = open.has(i)
              const qId = `${uid}-q${i}`
              const aId = `${uid}-a${i}`
              return (
                <div key={item.q} data-cp="rise" className="cp-hide cp-faq-item" data-open={isOpen ? 'true' : 'false'}>
                  <h3 className="cp-faq-h">
                    <button
                      id={qId}
                      type="button"
                      className="cp-faq-q"
                      aria-expanded={isOpen}
                      aria-controls={aId}
                      onClick={() => toggle(i)}
                      onKeyDown={(event) => onKey(event, i)}
                    >
                      <span className="cp-faq-q-text font-display">{item.q}</span>
                      <span className="cp-faq-icon" aria-hidden="true" />
                    </button>
                  </h3>
                  <div id={aId} role="region" aria-labelledby={qId} className="cp-faq-panel" inert={!isOpen}>
                    <div className="cp-faq-panel-inner">
                      <p className="cp-faq-a">
                        {item.a}
                        {item.link && (
                          <>
                            {' '}
                            <a href={item.link.href} target="_blank" rel="noopener noreferrer" className="cp-link">
                              {item.link.label}
                              <ArrowUpRight size={12} strokeWidth={1.25} aria-hidden="true" className="ml-1 inline" />
                              <span className="sr-only"> (opens in a new tab)</span>
                            </a>
                          </>
                        )}
                      </p>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </div>
    </section>
  )
}
