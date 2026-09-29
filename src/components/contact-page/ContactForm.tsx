import { useEffect, useId, useRef, useState } from 'react'
import { ArrowRight } from 'lucide-react'
import { CONTACT_PAGE } from '../../lib/contact-page'
import { PROPERTY } from '../../lib/property'
import { clearEnquiryInterest, peekEnquiryInterest, sendEnquiry } from '../../lib/enquiry'
import { CountryPicker } from '../forms/CountryPicker'
import { DEFAULT_COUNTRY, type Country } from '../forms/countries'
import { Field } from '../forms/Field'
import { fieldA11y, isEmail } from '../forms/field-helpers'

const copy = CONTACT_PAGE.form

type Name = 'firstName' | 'lastName' | 'email' | 'phone' | 'message'
type Values = Record<Name, string>
type Errors = Partial<Record<Name, string>>
type Status = 'idle' | 'sending' | 'done' | 'handoff' | 'error'

const EMPTY: Values = { firstName: '', lastName: '', email: '', phone: '', message: '' }

/** What each field needs to be sent. The order is the order errors are checked in. */
function validate(values: Values): Errors {
  const errors: Errors = {}
  if (!values.firstName.trim()) errors.firstName = 'Please enter your first name.'
  if (!values.lastName.trim()) errors.lastName = 'Please enter your last name.'
  if (!values.email.trim()) errors.email = 'Please enter your email address.'
  else if (!isEmail(values.email)) errors.email = 'Please enter a valid email address, like name@example.com.'
  const digits = values.phone.replace(/\D/g, '')
  if (!digits) errors.phone = 'Please enter your phone number.'
  else if (digits.length < 6) errors.phone = 'That number looks too short — please check it.'
  if (!values.message.trim()) errors.message = 'Please tell us how we can help.'
  return errors
}

/**
 * The Contact Us page's form.
 *
 * Built from the shared form parts (components/forms) — the same fields, pickers
 * and button as the Register Your Interest form, at the roomier density a
 * dedicated contact page can afford. Every field has a label that stays, and
 * the form says what is wrong, where, before it sends.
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
  const [country, setCountry] = useState<Country>(DEFAULT_COUNTRY)
  const [nationality, setNationality] = useState<Country | null>(null)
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
          nationality && `Nationality: ${nationality.name}`,
          '',
          values.message.trim(),
          '',
          'Sent from the Contact Us page.',
        ],
        payload: { ...values, phone, nationality: nationality?.name ?? '', source: 'Contact Us page' },
      })
      setStatus(result)
    } catch {
      setStatus('error')
    }
  }

  if (status === 'done' || status === 'handoff') {
    return (
      <div role="status" className="fm fm-done">
        <span aria-hidden="true" className="fm-rule" />
        <p className="fm-done-text font-display">
          {status === 'handoff' ? copy.handoffMessage : copy.successMessage}
        </p>
        <button
          type="button"
          className="fm-textbtn"
          onClick={() => {
            setValues(EMPTY)
            setNationality(null)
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
    <form
      id="contact-form"
      ref={form}
      className="fm cp-form"
      onSubmit={onSubmit}
      noValidate
      aria-labelledby={`${uid}-h`}
    >
      <div className="fm-head">
        <h3 id={`${uid}-h`} className="fm-title font-display">
          {copy.heading}
        </h3>
        <p className="fm-note">{copy.note}</p>
      </div>

      <div className="fm-fields">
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
            className="fm-input"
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
            className="fm-input"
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
            className="fm-input"
          />
        </Field>

        <Field id={`${uid}-phone`} label="Phone number" required error={shown('phone')} wide>
          <div className="fm-phone">
            <CountryPicker
              id={`${uid}-dial`}
              variant="dial"
              value={country}
              onChange={setCountry}
              label="Country code"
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
              className="fm-input"
            />
          </div>
        </Field>

        <Field id={`${uid}-nat`} label="Nationality" error={undefined} wide>
          <CountryPicker
            id={`${uid}-nat`}
            variant="country"
            value={nationality}
            onChange={setNationality}
            label="Nationality"
            placeholder="Select your nationality"
          />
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
            className="fm-input fm-textarea"
          />
        </Field>
      </div>

      {status === 'error' && (
        <p role="alert" className="fm-alert">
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

      <button type="submit" className="fm-submit" disabled={status === 'sending'}>
        {status === 'sending' ? 'Sending…' : copy.submitLabel}
        <ArrowRight size={15} strokeWidth={1.25} aria-hidden="true" />
      </button>

      <p className="fm-privacy">{copy.privacyNote}</p>
    </form>
  )
}
