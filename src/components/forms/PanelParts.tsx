import type { ReactNode } from 'react'
import { ArrowRight } from 'lucide-react'
import './forms.css'

/**
 * The parts a form in the panel skin is built from — shared by the Register
 * Your Interest and Contact Us forms, so the two read as one design.
 *
 * The fields themselves are the shared `Field`; these are everything around
 * them: the glass panel, the head with its progress count, the submit button
 * and the sent mark. The form carries `data-skin="panel"`; see forms.css.
 */

/**
 * The frosted panel a form sits in, with a soft light that follows the
 * pointer across it. The light is drawn from two CSS variables written here,
 * so moving it costs no render.
 */
export function FormPanel({ children }: { children: ReactNode }) {
  return (
    <div
      className="fm-panel"
      onPointerMove={(event) => {
        const panel = event.currentTarget
        const box = panel.getBoundingClientRect()
        panel.style.setProperty('--fm-x', `${event.clientX - box.left}px`)
        panel.style.setProperty('--fm-y', `${event.clientY - box.top}px`)
      }}
    >
      {children}
    </div>
  )
}

/**
 * The head: a small label and a count of the required fields done, the title,
 * a line of explanation, and a hairline that fills as the count climbs.
 */
export function PanelHead({
  eyebrow,
  title,
  titleId,
  lede,
  complete,
  total,
}: {
  eyebrow: string
  title: string
  /** For a form that names itself by its title (`aria-labelledby`). */
  titleId?: string
  lede: string
  complete: number
  total: number
}) {
  return (
    <div className="fm-head">
      <div className="fm-kicker">
        <span>{eyebrow}</span>
        <span className="fm-count" aria-hidden="true">
          <b>{complete}</b>/{total}
        </span>
      </div>
      <h3 id={titleId} className="fm-title font-display">
        {title}
      </h3>
      <p className="fm-lede">{lede}</p>
      <span className="fm-progress" aria-hidden="true">
        <span style={{ transform: `scaleX(${total ? complete / total : 0})` }} />
      </span>
    </div>
  )
}

/**
 * The submit bar: the label to the left, the arrow in a dark disc to the
 * right. Two arrows: on hover the first leaves through the disc's right as the
 * second arrives from its left, so the arrow always comes to rest dead centre.
 */
export function SubmitButton({ label, sending }: { label: string; sending: boolean }) {
  return (
    <button type="submit" className="fm-submit" disabled={sending} data-sending={sending}>
      <span>{sending ? 'Sending…' : label}</span>
      <span className="fm-submit-icon" aria-hidden="true">
        {sending ? (
          <span className="fm-spinner" />
        ) : (
          <>
            <ArrowRight className="fm-arrow" size={15} strokeWidth={1.25} />
            <ArrowRight className="fm-arrow fm-arrow-next" size={15} strokeWidth={1.25} />
          </>
        )}
      </span>
    </button>
  )
}

/** A check drawing itself inside a circle — the sent state's mark. */
export function SentMark() {
  return (
    <svg className="fm-done-mark" viewBox="0 0 48 48" aria-hidden="true">
      <circle cx="24" cy="24" r="22" />
      <path d="M15 24.5l6 6 12-13" />
    </svg>
  )
}
