/**
 * Sending a lead to Salesforce, for every form on the site.
 *
 * The forms post to /api/salesforce (functions/api/salesforce.ts), the same
 * endpoint and the same fields as the live site's forms, so Salesforce gets
 * these leads in the same shape as the live site's. What the browser has to get
 * right, it gets right here:
 *
 * - The phone number is checked with libphonenumber, as on the live site.
 *   Salesforce rejects a number it can't normalise. It is sent as
 *   "+<calling code> <national number>", with the region read off the number
 *   itself, so a pasted foreign number under the wrong flag still lands under
 *   the right country.
 * - The nationality is sent as Salesforce writes it (forms/salesforce-nationality).
 * - The project goes in `project_name` exactly as the live site derives it from
 *   the page address, because Salesforce files the lead under
 *   "<project> Interest form".
 * - UTM parameters ride along from the page address.
 *
 * Two build-time settings switch it on: VITE_LEAD_ENDPOINT (the endpoint's URL,
 * "/api/salesforce" when the site and endpoint share a host) and
 * VITE_TURNSTILE_SITE_KEY. Without an endpoint, as on the GitHub Pages
 * preview, a form opens a pre-filled email to the sales inbox instead, so
 * a submit button is never a dead end.
 */
import type { CountryCode, PhoneNumber } from 'libphonenumber-js'
import type { Country } from '../components/forms/countries'

export const LEAD_ENDPOINT: string | null = import.meta.env.VITE_LEAD_ENDPOINT || null
export const TURNSTILE_SITE_KEY: string = import.meta.env.VITE_TURNSTILE_SITE_KEY || ''

// --- The phone number -------------------------------------------------------

type PhoneLib = typeof import('libphonenumber-js/max')

let phoneLib: Promise<PhoneLib> | null = null

/**
 * libphonenumber with its full metadata, the same check the live site runs.
 * It is about 65 kB compressed, so it loads when a form first appears, not
 * with the page.
 */
export function loadPhoneLib(): Promise<PhoneLib> {
  phoneLib ??= import('libphonenumber-js/max')
  return phoneLib
}

export interface ParsedPhone {
  valid: boolean
  /** "+971 501234567": the shape the live site sends and Salesforce splits on the space. */
  phone: string
  /** "+971" */
  dialCode: string
  /** "AE", or "" when the number belongs to no single region. */
  regionCode: string
}

/**
 * Reads a number typed after the code picker's code. A number typed with its
 * own "+" or "00" is read as international and the picker is ignored, since
 * the visitor has said which country it is.
 */
export function parsePhone(lib: PhoneLib, country: Country, typed: string): ParsedPhone {
  const raw = typed.trim()
  const invalid: ParsedPhone = { valid: false, phone: '', dialCode: '', regionCode: '' }
  if (!raw) return invalid

  let parsed: PhoneNumber | undefined
  if (/^(\+|00)/.test(raw)) {
    parsed = lib.parsePhoneNumberFromString(raw.replace(/^00/, '+'))
  } else {
    const iso = country.iso.toUpperCase()
    parsed = lib.isSupportedCountry(iso)
      ? lib.parsePhoneNumberFromString(raw, iso as CountryCode)
      : lib.parsePhoneNumberFromString(raw, { defaultCallingCode: country.dial.replace('+', '') })
  }
  if (!parsed) return invalid

  return {
    valid: parsed.isValid(),
    phone: `+${parsed.countryCallingCode} ${parsed.nationalNumber}`,
    dialCode: `+${parsed.countryCallingCode}`,
    regionCode: parsed.country ?? '',
  }
}

// --- The project -----------------------------------------------------------

/**
 * "reem-eleven" → "Reem Eleven", "saas-hills" → "Saas Hills": the live site's
 * formatProjectName, applied to the same property slug. The result is kept
 * identical to the live site's, not prettier, because it is the project's
 * name in Salesforce.
 */
export const projectNameFor = (slug: string) =>
  slug
    .split('-')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ')

// --- Sending ----------------------------------------------------------------

export interface Lead {
  firstName: string
  lastName: string
  email: string
  phone: ParsedPhone
  nationality?: string
  message?: string
  /** From projectNameFor; "" when the form is not about one property. */
  projectName: string
}

/** A refusal from the endpoint, with a message meant for the visitor when there is one. */
export class LeadError extends Error {
  readonly type: string
  readonly duplicate: boolean
  /** True when `message` came from Salesforce or validation and is worth showing as it is. */
  readonly specific: boolean

  constructor(message: string, type: string) {
    super(message)
    this.type = type
    this.duplicate = /already exists/i.test(message)
    this.specific = type === 'salesforce_error' || type === 'validation_error'
  }
}

/** Posts a lead. Resolves when Salesforce accepted it; rejects with a LeadError otherwise. */
export async function postLead(lead: Lead, turnstileToken: string, form: 'register_interest' | 'contact') {
  if (!LEAD_ENDPOINT) throw new LeadError('No lead endpoint is configured.', 'client_error')

  const params = new URLSearchParams(window.location.search)
  const body = new URLSearchParams({
    first_name: lead.firstName.trim(),
    last_name: lead.lastName.trim(),
    email: lead.email.trim(),
    phone_number: lead.phone.phone,
    dial_code: lead.phone.dialCode,
    region_code: lead.phone.regionCode,
    nationality: lead.nationality ?? '',
    message: lead.message?.trim() ?? '',
    utm_source: params.get('utm_source') ?? '',
    utm_medium: params.get('utm_medium') ?? '',
    utm_campaign: params.get('utm_campaign') ?? '',
    utm_content: params.get('utm_content') ?? '',
    project_name: lead.projectName,
    'cf-turnstile-response': turnstileToken,
  })

  let response: Response
  try {
    response = await fetch(LEAD_ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded', Accept: 'application/json' },
      body,
    })
  } catch {
    throw new LeadError('Network error. Please check your connection and try again.', 'network_error')
  }

  let result: { success?: boolean; message?: string; errors?: string[]; type?: string } = {}
  try {
    result = await response.json()
  } catch {
    // Not JSON: an outage page or a proxy error. Treated as a failure below.
  }
  if (!response.ok || result.success === false) {
    const message = result.errors?.[0] || result.message || 'Something went wrong.'
    throw new LeadError(message, result.type ?? 'server_error')
  }

  trackLead(form, lead.projectName)
}

/**
 * The live site's analytics event for a lead Salesforce accepted, pushed to
 * the GTM dataLayer. Harmless before GTM loads: the event waits in the array.
 * Never include anything personal here.
 */
function trackLead(form: string, projectName: string) {
  window.dataLayer = window.dataLayer || []
  window.dataLayer.push({
    event: 'generate_lead',
    form_name: form,
    project_name: projectName || '(none)',
    page_path: window.location.pathname,
  })
}
