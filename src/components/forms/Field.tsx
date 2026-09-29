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
  children,
}: {
  id: string
  label: string
  required?: boolean
  error: string | undefined
  /** Spans both columns. */
  wide?: boolean
  children: ReactNode
}) {
  return (
    <div className="fm-field" data-wide={wide ? 'true' : 'false'} data-invalid={error ? 'true' : 'false'}>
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
      <div className="fm-control">{children}</div>
      <p id={`${id}-err`} className="fm-error" aria-live="polite">
        {error ?? ''}
      </p>
    </div>
  )
}
