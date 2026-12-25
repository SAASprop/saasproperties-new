import { useEffect, useId, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { X } from 'lucide-react'
import { BRAND } from '../lib/content'
import { projectNameFor } from '../lib/lead'
import { useProperty } from '../lib/property-context'
import { useMotionDisabled } from '../lib/motion'
import { CountryPicker } from './forms/CountryPicker'
import { DEFAULT_COUNTRY, type Country } from './forms/countries'
import { Field } from './forms/Field'
import { fieldA11y, isEmail } from './forms/field-helpers'
import { leadErrorText, phoneProblem, useLead } from './forms/useLead'

/** "Download floorplan" → "floorplan": the document, without the button's verb. */
const documentName = (doc: GatedDocument) => doc.label.replace(/^download\s+/i, '').toLowerCase()

type Name = 'firstName' | 'lastName' | 'email' | 'phone'
type Values = Record<Name, string>
const EMPTY: Values = { firstName: '', lastName: '', email: '', phone: '' }

/** What the lead needs before the document opens: what Salesforce needs. */
function validate(values: Values, phoneError: string | undefined) {
  const errors: Partial<Record<Name, string>> = {}
  if (!values.firstName.trim()) errors.firstName = 'Please enter your first name.'
  if (!values.lastName.trim()) errors.lastName = 'Please enter your last name.'
  if (!values.email.trim()) errors.email = 'Please enter your email address.'
  else if (!isEmail(values.email)) errors.email = 'Please enter a valid email address.'
  if (phoneError) errors.phone = phoneError
  return errors
}

/** What the visitor asked for, and where it lives. */
export interface GatedDocument {
  label: string
  url: string
}

/**
 * Takes a name and a way to reach the visitor before handing over a document.
 *
 * A floor plan or a brochure is the most qualified signal on the page — someone
 * asking for one is further along than someone reading it — so it is worth a
 * form. The document still opens either way: the gate is a request, not a
 * toll, and refusing to hand over the file after asking would be worse than not
 * asking.
 *
 * It opens the PDF in a new tab rather than navigating, so the page the visitor
 * was reading is still behind it when they come back. That is also why the tab
 * is opened inside the submit handler and not after an await — a `window.open`
 * that is not the direct result of a click is a popup, and gets blocked.
 *
 * The details go to Salesforce as a lead on this property (useLead), with the
 * document named in the message, while the visitor is already reading it.
 */
export function DocumentGate({
  document: doc,
  onClose,
}: {
  document: GatedDocument | null
  onClose: () => void
}) {
  const property = useProperty()
  const reducedMotion = useMotionDisabled()
  const dialogRef = useRef<HTMLDivElement>(null)
  const restoreFocusTo = useRef<HTMLElement | null>(null)
  const uid = useId()
  const [sent, setSent] = useState(false)
  const [values, setValues] = useState<Values>(EMPTY)
  const [country, setCountry] = useState<Country>(DEFAULT_COUNTRY)
  const [touched, setTouched] = useState<Partial<Record<Name, boolean>>>({})
  const [submitted, setSubmitted] = useState(false)
  /** The lead's progress, shown under "opened". */
  const [delivery, setDelivery] = useState<'sending' | 'done' | 'handoff' | 'error'>('sending')
  const [failure, setFailure] = useState<string | null>(null)
  const lead = useLead('register_interest')

  const open = doc !== null
  const errors = validate(values, phoneProblem(lead.lib, country, values.phone))
  const shown = (name: Name) => (submitted || touched[name] ? errors[name] : undefined)
  const filled = (name: Name) => values[name].trim() !== ''
  const set = (name: Name) => (event: { target: { value: string } }) =>
    setValues((v) => ({ ...v, [name]: event.target.value }))
  const leave = (name: Name) => () => setTouched((t) => ({ ...t, [name]: true }))

  /** Closing is the one thing that clears the sent state. The details stay, for the next document. */
  const close = () => {
    setSent(false)
    setSubmitted(false)
    setTouched({})
    onClose()
  }

  useEffect(() => {
    if (!open) return

    restoreFocusTo.current = window.document.activeElement as HTMLElement | null
    // The first field, not the dialog: this is a form, and the thing to do on
    // opening it is to start filling it in.
    dialogRef.current?.querySelector<HTMLInputElement>('input')?.focus()

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') close()
    }
    window.addEventListener('keydown', onKeyDown)

    const previous = window.document.body.style.overflow
    window.document.body.style.overflow = 'hidden'

    return () => {
      window.removeEventListener('keydown', onKeyDown)
      window.document.body.style.overflow = previous
      restoreFocusTo.current?.focus()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open])

  const submit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!doc) return
    setSubmitted(true)
    const firstProblem = (Object.keys(errors) as Name[])[0]
    if (firstProblem) {
      dialogRef.current?.querySelector<HTMLElement>(`[name="${firstProblem}"]`)?.focus()
      return
    }

    // Straight from the click, so the browser treats it as user-initiated.
    window.open(doc.url, '_blank', 'noopener,noreferrer')
    setSent(true)
    setDelivery('sending')
    setFailure(null)

    lead
      .send(
        {
          firstName: values.firstName,
          lastName: values.lastName,
          email: values.email,
          country,
          phoneTyped: values.phone,
          message: `Requested the ${documentName(doc)} from the website.`,
          projectName: projectNameFor(property.slug),
        },
        {
          to: BRAND.email,
          subject: `${doc.label} — ${property.name}`,
          lines: (phone) => [
            `Requested: ${doc.label}`,
            `Name: ${values.firstName.trim()} ${values.lastName.trim()}`,
            `Email: ${values.email.trim()}`,
            `Phone: ${phone}`,
            `Property: ${property.name}`,
          ],
        },
      )
      .then(setDelivery, (error) => {
        setFailure(leadErrorText(error))
        setDelivery('error')
      })
  }

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-[60] grid place-items-center bg-bg/95 px-5 py-8"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: reducedMotion ? 0 : 0.25, ease: 'easeOut' }}
          onClick={close}
          role="dialog"
          aria-modal="true"
          aria-label={`Request the ${documentName(doc)}`}
        >
          <motion.div
            ref={dialogRef}
            className="relative w-full max-w-lg border border-champagne/25 bg-surface p-7 sm:p-10"
            initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 18, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 10, scale: 0.99 }}
            transition={{ duration: reducedMotion ? 0 : 0.35, ease: [0.16, 1, 0.3, 1] }}
            onClick={(event) => event.stopPropagation()}
          >
            <button
              type="button"
              onClick={close}
              className="absolute right-4 top-4 grid h-9 w-9 place-items-center rounded-full border border-white/30 text-text transition-colors duration-300 hover:border-text hover:bg-text hover:text-bg"
              aria-label="Close"
            >
              <X size={15} strokeWidth={1.25} aria-hidden="true" />
            </button>

            {sent ? (
              <div role="status" className="py-6 text-center">
                <p className="font-display text-2xl not-italic text-text">
                  <span className="capitalize">{documentName(doc)}</span> opened
                </p>
                <p className="mt-3 text-sm leading-relaxed text-muted">
                  It should be in a new tab. If your browser blocked it,{' '}
                  <a
                    href={doc.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-champagne underline underline-offset-4"
                  >
                    open it here
                  </a>
                  .
                </p>
                <p className="mt-5 text-xs leading-relaxed text-muted" aria-live="polite">
                  {delivery === 'sending' && 'Sending your details to our team…'}
                  {delivery === 'done' && 'Thank you. A member of our team will be in touch.'}
                  {delivery === 'handoff' && 'We opened an email with your details. Send it and we will be in touch.'}
                  {delivery === 'error' && (
                    <>
                      {failure ?? 'We couldn’t send your details.'} You can reach us at{' '}
                      <a href={`mailto:${BRAND.email}`} className="text-champagne underline underline-offset-4">
                        {BRAND.email}
                      </a>
                      .
                    </>
                  )}
                </p>
              </div>
            ) : (
              <>
                <p className="eyebrow">{doc.label}</p>
                <h2 className="mt-4 font-display text-3xl italic leading-tight text-text">
                  Tell us where to send it
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-muted">
                  The {documentName(doc)} opens in a new tab. Leave your
                  details and a member of our team will follow up with you.
                </p>

                <form onSubmit={submit} noValidate className="fm mt-7" data-density="compact">
                  <div className="fm-fields">
                    <Field id={`${uid}-first`} label="First name" required error={shown('firstName')} filled={filled('firstName')}>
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
                    <Field id={`${uid}-last`} label="Last name" required error={shown('lastName')} filled={filled('lastName')}>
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
                    <Field id={`${uid}-email`} label="Email" required error={shown('email')} filled={filled('email')} wide>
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
                      <Field id={`${uid}-phone`} label="Phone number" required error={shown('phone')} filled={filled('phone')}>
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
                  </div>

                  <button
                    type="submit"
                    className="mt-2 w-full border border-champagne bg-champagne py-4 text-[11px] font-semibold uppercase tracking-[0.25em] text-bg transition-colors duration-300 hover:border-white hover:bg-white"
                  >
                    Open {documentName(doc)}
                  </button>
                </form>
              </>
            )}

            {/* Outside the form, so the check is still there to finish when
                the form has given way to "opened". */}
            {lead.turnstile}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
