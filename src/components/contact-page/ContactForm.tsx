import { useEffect, useId, useRef, useState } from 'react'
import { useContactDetails, useContactPage } from '../../lib/contact-page'
import { clearEnquiryInterest, peekEnquiryInterest } from '../../lib/enquiry'
import { CountryPicker } from '../forms/CountryPicker'
import { DEFAULT_COUNTRY, type Country } from '../forms/countries'
import { Field } from '../forms/Field'
import { PanelHead, SentMark, SubmitButton } from '../forms/PanelParts'
import { fieldA11y, isEmail } from '../forms/field-helpers'
import { nationalityForCrm } from '../forms/salesforce-nationality'
import { leadErrorText, phoneProblem, useLead } from '../forms/useLead'


type Name = 'firstName' | 'lastName' | 'email' | 'phone' | 'message'
type Values = Record<Name, string>
type Errors = Partial<Record<Name, string>>
type Status = 'idle' | 'sending' | 'done' | 'handoff' | 'error'

const EMPTY: Values = { firstName: '', lastName: '', email: '', phone: '', message: '' }
const REQUIRED: Name[] = ['firstName', 'lastName', 'email', 'phone', 'message']

/** What each field needs to be sent. The order is the order errors are checked in. */
function validate(values: Values, phoneError: string | undefined): Errors {
  const errors: Errors = {}
  if (!values.firstName.trim()) errors.firstName = 'Please enter your first name.'
  if (!values.lastName.trim()) errors.lastName = 'Please enter your last name.'
  if (!values.email.trim()) errors.email = 'Please enter your email address.'
  else if (!isEmail(values.email)) errors.email = 'Please enter a valid email address, like name@example.com.'
  if (phoneError) errors.phone = phoneError
  if (!values.message.trim()) errors.message = 'Please tell us how we can help.'
  return errors
}

/**
 * The Contact Us page's form.
 *
 * Built from the shared form parts (components/forms) in the same panel skin as
 * the Register Your Interest form — boxed fields with labels that rest inside
 * them and rise on focus, a tick on each field that passes, a count and a
 * line in the head that fill as the required fields come in, and the same
 * submit bar. The form says what is wrong, where, before it sends.
 *
 * Errors appear once a field has been left, or on submit — never while someone
 * is still typing their first character. On submit the first problem gets the
 * focus, so a keyboard or screen-reader user lands on it rather than hunting.
 */
export function ContactForm() {
  const copy = useContactPage().form
  const { email: inbox } = useContactDetails()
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
  const [failure, setFailure] = useState<string | null>(null)
  const lead = useLead('contact')

  // Used once: a later visit to this page starts with an empty message.
  useEffect(() => clearEnquiryInterest(), [])

  const errors = validate(values, phoneProblem(lead.lib, country, values.phone))
  const shown = (name: Name) => (submitted || touched[name] ? errors[name] : undefined)
  const filled = (name: Name) => values[name].trim() !== ''
  const valid = (name: Name) => filled(name) && !errors[name]
  const complete = REQUIRED.filter(valid).length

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
    setFailure(null)
    try {
      const result = await lead.send(
        {
          firstName: values.firstName,
          lastName: values.lastName,
          email: values.email,
          country,
          phoneTyped: values.phone,
          nationality: nationalityForCrm(nationality),
          message: values.message,
          // The live site's Contact Us form names no project either; an
          // "Enquire" from Our Projects is already in the message's first line.
          projectName: '',
        },
        {
          to: inbox.address,
          subject: 'Contact Us — website enquiry',
          lines: (phone) => [
            `Name: ${values.firstName.trim()} ${values.lastName.trim()}`,
            `Email: ${values.email.trim()}`,
            `Phone: ${phone}`,
            nationality && `Nationality: ${nationality.name}`,
            '',
            values.message.trim(),
            '',
            'Sent from the Contact Us page.',
          ],
        },
      )
      setStatus(result)
    } catch (error) {
      setFailure(leadErrorText(error))
      setStatus('error')
    }
  }

  if (status === 'done' || status === 'handoff') {
    return (
      <div role="status" className="fm fm-done" data-skin="panel">
        <SentMark />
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
      data-density="compact"
      data-skin="panel"
      onSubmit={onSubmit}
      noValidate
      aria-labelledby={`${uid}-h`}
    >
      <PanelHead
        eyebrow={copy.eyebrow}
        title={copy.heading}
        titleId={`${uid}-h`}
        lede={copy.note}
        complete={complete}
        total={REQUIRED.length}
      />

      <div className="fm-fields">
        <Field id={`${uid}-first`} label="First name" required error={shown('firstName')}
          filled={filled('firstName')}
          valid={valid('firstName')}
        >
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

        <Field id={`${uid}-last`} label="Last name" required error={shown('lastName')}
          filled={filled('lastName')}
          valid={valid('lastName')}
        >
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

        <Field id={`${uid}-email`} label="Email" required error={shown('email')}
          filled={filled('email')}
          valid={valid('email')}
          wide
        >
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

        {/* The code and the number as two boxes on one row, as in the
            Register Your Interest form. */}
        <div className="fm-row">
          <Field id={`${uid}-dial`} label="Code" error={undefined} filled>
            <CountryPicker
              id={`${uid}-dial`}
              variant="dial"
              value={country}
              onChange={setCountry}
              label="Country code"
              invalid={Boolean(shown('phone'))}
            />
          </Field>
          <Field
            id={`${uid}-phone`}
            label="Phone number"
            required
            error={shown('phone')}
            filled={filled('phone')}
            valid={valid('phone')}
          >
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
          </Field>
        </div>

        {/* Always "filled": the picker shows its placeholder where the label
            would rest. */}
        <Field id={`${uid}-nat`} label="Nationality" error={undefined} filled wide>
          <CountryPicker
            id={`${uid}-nat`}
            variant="country"
            value={nationality}
            onChange={setNationality}
            label="Nationality"
            placeholder="Select your nationality"
          />
        </Field>

        <Field id={`${uid}-msg`} label="Message" required error={shown('message')}
          filled={filled('message')}
          valid={valid('message')}
          wide
        >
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

      {lead.turnstile}

      {status === 'error' && (
        <p role="alert" className="fm-alert">
          {failure ?? (
            <>
              {copy.errorMessage}{' '}
              <a href={`mailto:${inbox.address}`}>{inbox.display}</a>.
            </>
          )}
        </p>
      )}

      {/* Said once, on a failed submit, so the count of problems is heard
          without anyone having to tab through the form to find them. */}
      <p className="sr-only" aria-live="polite">
        {submitted && Object.keys(errors).length > 0
          ? `${Object.keys(errors).length} ${Object.keys(errors).length === 1 ? 'field needs' : 'fields need'} attention.`
          : ''}
      </p>

      <SubmitButton label={copy.submitLabel} sending={status === 'sending'} />

      <p className="fm-privacy">{copy.privacyNote}</p>
    </form>
  )
}
