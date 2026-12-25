import { useEffect, useRef, useState } from 'react'
import { openMailDraft } from '../../lib/enquiry'
import {
  LEAD_ENDPOINT,
  LeadError,
  loadPhoneLib,
  parsePhone,
  postLead,
  type Lead,
} from '../../lib/lead'
import type { Country } from './countries'
import { Turnstile, type TurnstileHandle } from './Turnstile'

type PhoneLib = Awaited<ReturnType<typeof loadPhoneLib>>

/**
 * What is wrong with a phone number, in words, or undefined when nothing is.
 *
 * Until libphonenumber has loaded (a moment after the form appears) only the
 * length is checked; the full check always runs before sending.
 */
export function phoneProblem(
  lib: PhoneLib | null,
  country: Country,
  typed: string,
  required = true,
): string | undefined {
  const digits = typed.replace(/\D/g, '')
  if (!digits) return required ? 'Please enter your phone number.' : undefined
  if (!lib) return digits.length < 6 ? 'That number looks too short — please check it.' : undefined
  if (parsePhone(lib, country, typed).valid) return undefined
  return /^\s*(\+|00)/.test(typed)
    ? 'That doesn’t look like a valid phone number — please check it.'
    : `That doesn’t look like a valid ${country.name} number — check the code and the number.`
}

/**
 * Everything a lead form needs to send: libphonenumber for checking the
 * number, the Turnstile check, and `send`, which posts to Salesforce, or opens
 * an email draft when the build has no endpoint. `turnstile` must be rendered
 * inside the form.
 */
export function useLead(form: 'register_interest' | 'contact') {
  const check = useRef<TurnstileHandle>(null)
  const [lib, setLib] = useState<PhoneLib | null>(null)

  useEffect(() => {
    let live = true
    loadPhoneLib().then((l) => live && setLib(() => l))
    return () => {
      live = false
    }
  }, [])

  /**
   * Resolves "done" when Salesforce accepted the lead and "handoff" when an
   * email draft was opened instead; rejects with a LeadError.
   */
  const send = async (
    lead: Omit<Lead, 'phone'> & { country: Country; phoneTyped: string },
    /** The email draft used when there is no endpoint; `lines` gets the phone number as written. */
    mail: { to: string; subject: string; lines: (phone: string) => (string | false | null | undefined)[] },
  ): Promise<'done' | 'handoff'> => {
    const phone = parsePhone(await loadPhoneLib(), lead.country, lead.phoneTyped)

    if (!LEAD_ENDPOINT) {
      openMailDraft(mail.to, mail.subject, mail.lines(phone.phone || `${lead.country.dial} ${lead.phoneTyped.trim()}`))
      return 'handoff'
    }

    let token: string
    try {
      token = (await check.current?.token()) ?? ''
    } catch {
      throw new LeadError(
        'We couldn’t complete the security check. Please refresh the page and try again.',
        'verification',
      )
    }

    try {
      await postLead({ ...lead, phone }, token, form)
    } finally {
      // Single-use: a second attempt needs a fresh token.
      check.current?.reset()
    }
    return 'done'
  }

  return { lib, send, turnstile: <Turnstile ref={check} /> }
}

/** The message to show for a failed send: Salesforce's own words when they mean something. */
export const leadErrorText = (error: unknown): string | null =>
  error instanceof LeadError && (error.specific || error.type === 'verification' || error.type === 'network_error')
    ? error.message
    : null
