import type { ReactNode } from 'react'
import './forms.css'

/**
 * One labelled field: the label above, the control on its line, and room for a
 * message below — reserved, so an error appearing never shifts the fields
 * under it.
 *
 * Shared by the Contact Us form and the Register Your Interest form, so a field
 * looks and behaves the same wherever it is.
 */
export function Field({
  id,
  label,
  required = false,
  error,
  wide = false,
  filled = false,
  valid = false,
  children,
}: {
  id: string
  label: string
  required?: boolean
  error: string | undefined
  /** Spans both columns. */
  wide?: boolean
  /** Holds a value — lets a floating label stay raised once the field is left. */
  filled?: boolean
  /** Passes its rule — the boxed skin marks it with a tick. */
  valid?: boolean
  children: ReactNode
}) {
  return (
    <div
      className="fm-field"
      data-wide={wide ? 'true' : 'false'}
      data-invalid={error ? 'true' : 'false'}
      data-filled={filled ? 'true' : 'false'}
      data-valid={valid && !error ? 'true' : 'false'}
    >
      <label htmlFor={id} className="fm-label">
        {label}
        {required && (
          <span className="fm-req" aria-hidden="true">
            {' '}
            *
          </span>
        )}
        {required && <span className="sr-only"> (required)</span>}
      </label>
      <div className="fm-control">
        {children}
        {valid && (
          <svg className="fm-ok" viewBox="0 0 16 16" aria-hidden="true">
            <path d="M3.5 8.5l3 3 6-7" />
          </svg>
        )}
      </div>
      <p id={`${id}-err`} className="fm-error" aria-live="polite">
        {error ?? ''}
      </p>
    </div>
  )
}
