import { useEffect, useId, useRef, useState, type ReactNode } from 'react'
import { ArrowRight } from 'lucide-react'
import { CONTACT_PAGE } from '../../lib/contact-page'
import { PROPERTY } from '../../lib/property'
import { clearEnquiryInterest, peekEnquiryInterest, sendEnquiry } from '../../lib/enquiry'
import { CountryDialSelect } from '../Contact/CountryDialSelect'
import { COUNTRIES, type Country } from '../Contact/countries'

const copy = CONTACT_PAGE.form

type Name = 'firstName' | 'lastName' | 'email' | 'phone' | 'nationality' | 'message'
type Values = Record<Name, string>
type Errors = Partial<Record<Name, string>>
type Status = 'idle' | 'sending' | 'done' | 'handoff' | 'error'

const EMPTY: Values = { firstName: '', lastName: '', email: '', phone: '', nationality: '', message: '' }

/** What each field needs to be sent. The order is the order errors are checked in. */
function validate(values: Values): Errors {
  const errors: Errors = {}
  if (!values.firstName.trim()) errors.firstName = 'Please enter your first name.'
  if (!values.lastName.trim()) errors.lastName = 'Please enter your last name.'
  if (!values.email.trim()) errors.email = 'Please enter your email address.'
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(values.email.trim()))
    errors.email = 'Please enter a valid email address, like name@example.com.'
  const digits = values.phone.replace(/\D/g, '')
  if (!digits) errors.phone = 'Please enter your phone number.'
  else if (digits.length < 6) errors.phone = 'That number looks too short — please check it.'
  if (!values.message.trim()) errors.message = 'Please tell us how we can help.'
  return errors
}

/**
 * The Contact Us page's form.
 *
 * The same underline fields as the Register Your Interest form, with two
 * differences a dedicated contact page earns: every field has a visible label
 * rather than a placeholder that disappears as you type, and the form says what
 * is wrong, where, before it sends. It shares the dialling-code picker and the
 * sending logic with that form rather than keeping a second copy of either.
 *
 * Errors appear once a field has been left, or on submit — never while someone
 * is still typing their first character. On submit the first problem gets the
 * focus, so a keyboard or screen-reader user lands on it rather than hunting.
 */
export function ContactForm() {
  const form = useRef<HTMLFormElement>(null)
  const uid = useId()
  // An "Enquire" on the Our Projects page arrives here with the building named,
  // and the message opens with it.
  const [values, setValues] = useState<Values>(() => {
    const interest = peekEnquiryInterest()
    return interest ? { ...EMPTY, message: `I would like to know more about ${interest}.` } : EMPTY
  })
  const [country, setCountry] = useState<Country>(COUNTRIES[0])
  const [touched, setTouched] = useState<Partial<Record<Name, boolean>>>({})
  const [submitted, setSubmitted] = useState(false)
  const [status, setStatus] = useState<Status>('idle')

  // Used once: a later visit to this page starts with an empty message.
  useEffect(() => clearEnquiryInterest(), [])

  const errors = validate(values)
  const shown = (name: Name) => (submitted || touched[name] ? errors[name] : undefined)

  const set = (name: Name) => (event: { target: { value: string } }) =>
    setValues((v) => ({ ...v, [name]: event.target.value }))
  const leave = (name: Name) => () => setTouched((t) => ({ ...t, [name]: true }))

  const onSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setSubmitted(true)

    const firstProblem = (Object.keys(errors) as Name[])[0]
    if (firstProblem) {
      form.current?.querySelector<HTMLElement>(`[name="${firstProblem}"]`)?.focus()
      return
    }

    setStatus('sending')
    const phone = `${country.dial} ${values.phone.trim()}`
    try {
      const result = await sendEnquiry({
        endpoint: PROPERTY.contact.endpoint,
        to: CONTACT_PAGE.contact.email,
        subject: 'Contact Us — website enquiry',
        lines: [
          `Name: ${values.firstName.trim()} ${values.lastName.trim()}`,
          `Email: ${values.email.trim()}`,
          `Phone: ${phone}`,
          values.nationality.trim() && `Nationality: ${values.nationality.trim()}`,
          '',
          values.message.trim(),
          '',
          'Sent from the Contact Us page.',
        ],
        payload: { ...values, phone, source: 'Contact Us page' },
      })
      setStatus(result)
    } catch {
      setStatus('error')
    }
  }

  if (status === 'done' || status === 'handoff') {
    return (
      <div role="status" className="cp-form-done">
        <span aria-hidden="true" className="cp-rule" />
        <p className="cp-form-done-text font-display">
          {status === 'handoff' ? copy.handoffMessage : copy.successMessage}
        </p>
        <button
          type="button"
          className="cp-textbtn"
          onClick={() => {
            setValues(EMPTY)
            setTouched({})
            setSubmitted(false)
            setStatus('idle')
          }}
        >
          Send another message
        </button>
      </div>
    )
  }

  return (
    <form id="contact-form" ref={form} className="cp-form" onSubmit={onSubmit} noValidate aria-labelledby={`${uid}-h`}>
      <div className="cp-form-head">
        <h3 id={`${uid}-h`} className="cp-form-title font-display">
          {copy.heading}
        </h3>
        <p className="cp-form-note">{copy.note}</p>
      </div>

      <div className="cp-fields">
        <Field id={`${uid}-first`} label="First name" required error={shown('firstName')}>
          <input
            id={`${uid}-first`}
            name="firstName"
            type="text"
            autoComplete="given-name"
            maxLength={120}
            value={values.firstName}
            onChange={set('firstName')}
            onBlur={leave('firstName')}
            {...fieldA11y(`${uid}-first`, shown('firstName'))}
            className="cp-input"
          />
        </Field>

        <Field id={`${uid}-last`} label="Last name" required error={shown('lastName')}>
          <input
            id={`${uid}-last`}
            name="lastName"
            type="text"
            autoComplete="family-name"
            maxLength={120}
            value={values.lastName}
            onChange={set('lastName')}
            onBlur={leave('lastName')}
            {...fieldA11y(`${uid}-last`, shown('lastName'))}
            className="cp-input"
          />
        </Field>

        <Field id={`${uid}-email`} label="Email" required error={shown('email')} wide>
          <input
            id={`${uid}-email`}
            name="email"
            type="email"
            inputMode="email"
            autoComplete="email"
            maxLength={254}
            value={values.email}
            onChange={set('email')}
            onBlur={leave('email')}
            {...fieldA11y(`${uid}-email`, shown('email'))}
            className="cp-input"
          />
        </Field>

        <Field id={`${uid}-phone`} label="Phone number" required error={shown('phone')} wide>
          <div className="cp-phone">
            <CountryDialSelect
              id={`${uid}-dial`}
              value={country}
              onChange={setCountry}
              label="Country code"
              hideLabel
              invalid={Boolean(shown('phone'))}
            />
            <input
              id={`${uid}-phone`}
              name="phone"
              type="tel"
              inputMode="tel"
              autoComplete="tel-national"
              maxLength={32}
              value={values.phone}
              onChange={set('phone')}
              onBlur={leave('phone')}
              {...fieldA11y(`${uid}-phone`, shown('phone'))}
              className="cp-input"
            />
          </div>
        </Field>

        <Field id={`${uid}-nat`} label="Nationality" error={undefined} wide>
          <input
            id={`${uid}-nat`}
            name="nationality"
            type="text"
            autoComplete="country-name"
            list={`${uid}-nat-list`}
            maxLength={80}
            value={values.nationality}
            onChange={set('nationality')}
            className="cp-input"
          />
          <datalist id={`${uid}-nat-list`}>
            {COUNTRIES.map((c) => (
              <option key={c.iso} value={c.name} />
            ))}
          </datalist>
        </Field>

        <Field id={`${uid}-msg`} label="Message" required error={shown('message')} wide>
          <textarea
            id={`${uid}-msg`}
            name="message"
            rows={4}
            maxLength={4000}
            value={values.message}
            onChange={set('message')}
            onBlur={leave('message')}
            {...fieldA11y(`${uid}-msg`, shown('message'))}
            className="cp-input cp-textarea"
          />
        </Field>
      </div>

      {status === 'error' && (
        <p role="alert" className="cp-form-alert">
          {copy.errorMessage}{' '}
          <a href={`mailto:${CONTACT_PAGE.contact.email}`}>{CONTACT_PAGE.contact.email}</a>.
        </p>
      )}

      {/* Said once, on a failed submit, so the count of problems is heard
          without anyone having to tab through the form to find them. */}
      <p className="sr-only" aria-live="polite">
        {submitted && Object.keys(errors).length > 0
          ? `${Object.keys(errors).length} ${Object.keys(errors).length === 1 ? 'field needs' : 'fields need'} attention.`
          : ''}
      </p>

      <button type="submit" className="cp-submit" disabled={status === 'sending'}>
        {status === 'sending' ? 'Sending…' : copy.submitLabel}
        <ArrowRight size={15} strokeWidth={1.25} aria-hidden="true" />
      </button>

      <p className="cp-privacy">{copy.privacyNote}</p>
    </form>
  )
}

/** The accessible wiring an invalid field needs. */
function fieldA11y(id: string, error: string | undefined) {
  return {
    'aria-invalid': error ? (true as const) : undefined,
    'aria-describedby': error ? `${id}-err` : undefined,
    'aria-required': true as const,
  }
}

function Field({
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
    <div className="cp-field" data-wide={wide ? 'true' : 'false'} data-invalid={error ? 'true' : 'false'}>
      <label htmlFor={id} className="cp-label">
        {label}
        {required && (
          <span className="cp-req" aria-hidden="true">
            {' '}
            *
          </span>
        )}
        {required && <span className="sr-only"> (required)</span>}
      </label>
      <div className="cp-control">{children}</div>
      <p id={`${id}-err`} className="cp-error" aria-live="polite">
        {error ?? ''}
      </p>
    </div>
  )
}
