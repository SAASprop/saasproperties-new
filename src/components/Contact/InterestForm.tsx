import { useRef, useState } from 'react'
import { BRAND } from '../../lib/content'
import type { Property } from '../../lib/property'
import { CountryPicker } from '../forms/CountryPicker'
import { DEFAULT_COUNTRY, type Country } from '../forms/countries'
import { Field } from '../forms/Field'
import { PanelHead, SentMark, SubmitButton } from '../forms/PanelParts'
import { fieldA11y, isEmail } from '../forms/field-helpers'
import { leadErrorText, phoneProblem, useLead } from '../forms/useLead'


type Name = 'firstName' | 'lastName' | 'email' | 'phone'
type Values = Record<Name, string>
type Errors = Partial<Record<Name, string>>
type Status = 'idle' | 'sending' | 'done' | 'handoff' | 'error'

const EMPTY: Values = { firstName: '', lastName: '', email: '', phone: '' }
const REQUIRED: Name[] = ['firstName', 'lastName', 'email', 'phone']

/**
 * The live site's rules, which are Salesforce's: first and last name, a valid
 * email and a valid phone number, all required. Said in words under the field
 * rather than left to the browser's pop-up.
 */
function validate(values: Values, phoneError: string | undefined): Errors {
  const errors: Errors = {}
  if (!values.firstName.trim()) errors.firstName = 'Please enter your first name.'
  if (!values.lastName.trim()) errors.lastName = 'Please enter your last name.'
  if (!values.email.trim()) errors.email = 'Please enter your email address.'
  else if (!isEmail(values.email)) errors.email = 'Please enter a valid email address.'
  if (phoneError) errors.phone = phoneError
  return errors
}

/**
 * The Register Your Interest form, on the home and Reem Eleven pages.
 *
 * Built from the same parts as the Contact Us form (components/forms) at the
 * compact density: it sits in a panel over a photograph beside a large
 * heading, where a full-height form would outweigh both. The panel skin
 * (`data-skin="panel"`, forms.css) sets each field in its own soft box with a
 * label that rests inside it and rises on focus — never a placeholder that
 * vanishes — ticks a field once it passes, and fills a line under the head as
 * the required fields come in. The calling code is the shared country picker,
 * and a problem is named under its field.
 *
 * It sends to Salesforce through useLead, as the live site's Register Your
 * Interest form does: the same fields, under `projectName` (the property's, or
 * none on the home page). The build without an endpoint drafts an email.
 */
export function InterestForm({
  source,
  property,
  projectName,
}: {
  source: string
  property: Property
  /** The Salesforce project, from projectNameFor; "" when the form is about no one property. */
  projectName: string
}) {
  const { contact } = property
  const form = useRef<HTMLFormElement>(null)
  const [values, setValues] = useState<Values>(EMPTY)
  const [country, setCountry] = useState<Country>(DEFAULT_COUNTRY)
  const [touched, setTouched] = useState<Partial<Record<Name, boolean>>>({})
  const [submitted, setSubmitted] = useState(false)
  const [status, setStatus] = useState<Status>('idle')
  const [failure, setFailure] = useState<string | null>(null)
  const lead = useLead('register_interest')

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
          projectName,
        },
        {
          to: BRAND.email,
          subject: `${source} — viewing request`,
          lines: (phone) => [
            `Name: ${values.firstName} ${values.lastName}`.trim(),
            `Email: ${values.email}`,
            `Phone: ${phone}`,
            '',
            `Enquiry from: ${source}.`,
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
          {status === 'handoff' ? contact.handoffMessage : contact.successMessage}
        </p>
        <button
          type="button"
          className="fm-textbtn"
          onClick={() => {
            setValues(EMPTY)
            setTouched({})
            setSubmitted(false)
            setStatus('idle')
          }}
        >
          Send another
        </button>
      </div>
    )
  }

  return (
    <form ref={form} className="fm" data-density="compact" data-skin="panel" onSubmit={onSubmit} noValidate>
      {/* The gold asterisks mark what is required; screen readers hear
          "required" on each of those fields. */}
      <PanelHead
        eyebrow={contact.formEyebrow}
        title={contact.formTitle}
        lede={contact.formNote}
        complete={complete}
        total={REQUIRED.length}
      />

      <div className="fm-fields">
        <Field
          id="contact-firstName"
          label="First name"
          required
          error={shown('firstName')}
          filled={filled('firstName')}
          valid={valid('firstName')}
        >
          <input
            id="contact-firstName"
            name="firstName"
            type="text"
            autoComplete="given-name"
            maxLength={256}
            value={values.firstName}
            onChange={set('firstName')}
            onBlur={leave('firstName')}
            {...fieldA11y('contact-firstName', shown('firstName'))}
            className="fm-input"
          />
        </Field>

        <Field
          id="contact-lastName"
          label="Last name"
          required
          error={shown('lastName')}
          filled={filled('lastName')}
          valid={valid('lastName')}
        >
          <input
            id="contact-lastName"
            name="lastName"
            type="text"
            autoComplete="family-name"
            maxLength={256}
            value={values.lastName}
            onChange={set('lastName')}
            onBlur={leave('lastName')}
            {...fieldA11y('contact-lastName', shown('lastName'))}
            className="fm-input"
          />
        </Field>

        <Field
          id="contact-email"
          label="Email"
          required
          error={shown('email')}
          filled={filled('email')}
          valid={valid('email')}
          wide
        >
          <input
            id="contact-email"
            name="email"
            type="email"
            inputMode="email"
            autoComplete="email"
            maxLength={256}
            value={values.email}
            onChange={set('email')}
            onBlur={leave('email')}
            {...fieldA11y('contact-email', shown('email'))}
            className="fm-input"
          />
        </Field>

        {/* The code and the number as two boxes on one row: the code reads as
            the control it is, rather than as text squeezed into the number's
            box, and each gets its own label. */}
        <div className="fm-row">
          <Field id="contact-dial" label="Code" error={undefined} filled>
            <CountryPicker
              id="contact-dial"
              variant="dial"
              value={country}
              onChange={setCountry}
              label="Country code"
              invalid={Boolean(shown('phone'))}
            />
          </Field>
          <Field
            id="contact-phone"
            label="Phone number"
            required
            error={shown('phone')}
            filled={filled('phone')}
            valid={valid('phone')}
          >
            <input
              id="contact-phone"
              name="phone"
              type="tel"
              inputMode="tel"
              autoComplete="tel-national"
              maxLength={32}
              value={values.phone}
              onChange={set('phone')}
              onBlur={leave('phone')}
              {...fieldA11y('contact-phone', shown('phone'))}
              className="fm-input"
            />
          </Field>
        </div>
      </div>

      {lead.turnstile}

      {status === 'error' && (
        <p role="alert" className="fm-alert">
          {failure ?? (
            <>
              {contact.errorMessage} <a href={`mailto:${BRAND.email}`}>{BRAND.email}</a>
            </>
          )}
        </p>
      )}

      <p className="sr-only" aria-live="polite">
        {submitted && Object.keys(errors).length > 0
          ? `${Object.keys(errors).length} ${Object.keys(errors).length === 1 ? 'field needs' : 'fields need'} attention.`
          : ''}
      </p>

      <SubmitButton label={contact.submitLabel} sending={status === 'sending'} />

      <p className="fm-privacy">{contact.privacyNote}</p>
    </form>
  )
}
