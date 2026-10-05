import { useRef, useState } from 'react'
import { BRAND } from '../../lib/content'
import { PROPERTY } from '../../lib/property'
import { sendEnquiry } from '../../lib/enquiry'
import { CountryPicker } from '../forms/CountryPicker'
import { DEFAULT_COUNTRY, type Country } from '../forms/countries'
import { Field } from '../forms/Field'
import { PanelHead, SentMark, SubmitButton } from '../forms/PanelParts'
import { fieldA11y, isEmail } from '../forms/field-helpers'

const { contact } = PROPERTY

type Name = 'firstName' | 'lastName' | 'email' | 'phone'
type Values = Record<Name, string>
type Errors = Partial<Record<Name, string>>
type Status = 'idle' | 'sending' | 'done' | 'handoff' | 'error'

const EMPTY: Values = { firstName: '', lastName: '', email: '', phone: '' }
const REQUIRED: Name[] = ['firstName', 'lastName', 'email']

/**
 * The rules this form has always had — first name, last name and a valid email
 * required; the phone optional — now said in words under the field rather than
 * left to the browser's pop-up.
 */
function validate(values: Values): Errors {
  const errors: Errors = {}
  if (!values.firstName.trim()) errors.firstName = 'Please enter your first name.'
  if (!values.lastName.trim()) errors.lastName = 'Please enter your last name.'
  if (!values.email.trim()) errors.email = 'Please enter your email address.'
  else if (!isEmail(values.email)) errors.email = 'Please enter a valid email address.'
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
 * What it sends, and how, is unchanged: the same draft or payload through
 * sendEnquiry, the same fields, the phone still optional.
 */
export function InterestForm({ source }: { source: string }) {
  const form = useRef<HTMLFormElement>(null)
  const [values, setValues] = useState<Values>(EMPTY)
  const [country, setCountry] = useState<Country>(DEFAULT_COUNTRY)
  const [touched, setTouched] = useState<Partial<Record<Name, boolean>>>({})
  const [submitted, setSubmitted] = useState(false)
  const [status, setStatus] = useState<Status>('idle')
  const dial = country.dial

  const errors = validate(values)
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
    try {
      const result = await sendEnquiry({
        endpoint: contact.endpoint,
        to: BRAND.email,
        subject: `${source} — viewing request`,
        lines: [
          `Name: ${values.firstName} ${values.lastName}`.trim(),
          `Email: ${values.email}`,
          values.phone && `Phone: ${dial} ${values.phone}`,
          '',
          `Enquiry from: ${source}.`,
        ],
        payload: {
          ...values,
          phone: values.phone ? `${dial} ${values.phone}` : '',
          property: PROPERTY.name,
        },
      })
      setStatus(result)
    } catch {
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
            <CountryPicker id="contact-dial" variant="dial" value={country} onChange={setCountry} label="Country code" />
          </Field>
          <Field id="contact-phone" label="Phone number" error={undefined} filled={filled('phone')}>
            <input
              id="contact-phone"
              name="phone"
              type="tel"
              inputMode="tel"
              autoComplete="tel-national"
              maxLength={32}
              value={values.phone}
              onChange={set('phone')}
              className="fm-input"
            />
          </Field>
        </div>
      </div>

      {status === 'error' && (
        <p role="alert" className="fm-alert">
          {contact.errorMessage} <a href={`mailto:${BRAND.email}`}>{BRAND.email}</a>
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
