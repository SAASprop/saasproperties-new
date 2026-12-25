/**
 * Validation and Salesforce payload for the lead forms.
 *
 * Ported from the live site (saasproperties-astro,
 * src/utils/validations/lead-form.ts). The field names the browser posts and
 * the JSON sent to Salesforce are the same as there, so the CRM receives these
 * leads in exactly the same shape as the live site's.
 */
import { SALESFORCE_COUNTRY_CODES } from './salesforce-country-codes'

export interface LeadData {
  firstName: string
  lastName: string
  email: string
  phone: string
  dialCode: string
  nationality: string
  message: string
  projectName: string
  utmSource: string
  utmMedium: string
  utmCampaign: string
  utmContent: string
}

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

/** Long enough for any real value, short enough that nobody can post a novel. */
const LIMITS = { name: 120, email: 254, phone: 32, text: 4000, short: 256 }

const field = (form: FormData, name: string, max = LIMITS.short) =>
  String(form.get(name) ?? '')
    .trim()
    .slice(0, max)

/**
 * The number's country for Salesforce's `dialCode` field.
 *
 * Preferred: the full picklist value ("Russia (+7)"), from the region code the
 * browser read off the number. Salesforce needs it to tell apart countries that
 * share a dial code. Then the bare dial code the browser sent, then the one at
 * the front of the phone string; with neither, "" and Salesforce falls back to
 * its own detection.
 */
function resolveDialCode(form: FormData, phone: string): string {
  const region = field(form, 'region_code').toUpperCase()
  const picklist = SALESFORCE_COUNTRY_CODES[region]
  if (picklist) return picklist
  const submitted = field(form, 'dial_code')
  if (/^\+\d{1,4}$/.test(submitted)) return submitted
  return /^(\+\d{1,4}) \d/.exec(phone)?.[1] ?? ''
}

export function validateLeadForm(form: FormData): { errors: string[]; data?: LeadData } {
  const firstName = field(form, 'first_name', LIMITS.name)
  const lastName = field(form, 'last_name', LIMITS.name)
  const email = field(form, 'email', LIMITS.email)
  const phone = field(form, 'phone_number', LIMITS.phone)

  const errors: string[] = []
  if (!firstName) errors.push('First name is required.')
  if (!lastName) errors.push('Last name is required.')
  if (!email || !EMAIL.test(email)) errors.push('A valid email address is required.')
  if (!phone || phone.length < 7) errors.push('A valid phone number is required.')
  if (errors.length > 0) return { errors }

  return {
    errors,
    data: {
      firstName,
      lastName,
      email,
      phone,
      dialCode: resolveDialCode(form, phone),
      nationality: field(form, 'nationality'),
      message: field(form, 'message', LIMITS.text),
      projectName: field(form, 'project_name'),
      utmSource: field(form, 'utm_source'),
      utmMedium: field(form, 'utm_medium'),
      utmCampaign: field(form, 'utm_campaign'),
      utmContent: field(form, 'utm_content'),
    },
  }
}

export function buildSalesforceLeadPayload(data: LeadData) {
  return {
    firstName: data.firstName,
    lastName: data.lastName,
    email: data.email,
    phone: data.phone,
    // Salesforce assumes UAE for any dial code it can't detect itself, then
    // rejects the number. Omitted when unknown, as on the live site.
    ...(data.dialCode ? { dialCode: data.dialCode } : {}),
    nationality: data.nationality,
    message: data.message,
    source: `${data.projectName} Interest form`,
    utm_source: data.utmSource,
    utm_medium: data.utmMedium,
    utm_campaign: data.utmCampaign,
    utm_content: data.utmContent,
  }
}
