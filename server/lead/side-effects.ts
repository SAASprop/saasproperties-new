/**
 * Everything around the Salesforce call: the Turnstile check before it, the D1
 * backup and the Facebook Conversions API event after it. Ported from the live
 * site (saasproperties-astro: utils/turnstile.ts, utils/leads-db.ts,
 * utils/facebook-pixel.ts). The D1 table is the same schema (schema.sql here),
 * so both sites can write to one backup database.
 */
import type { LeadData } from './lead-form'
import type { ParsedUserAgent } from './user-agent'

// --- Turnstile -------------------------------------------------------------

export async function verifyTurnstile(token: string, secret: string, ip: string) {
  try {
    const response = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({ secret, response: token, remoteip: ip }),
    })
    const data = (await response.json()) as { success: boolean; 'error-codes'?: string[] }
    return { success: data.success, errorCodes: data['error-codes'] }
  } catch (err) {
    console.error('Turnstile verification error:', err)
    return { success: false, errorCodes: ['network-error'] }
  }
}

// --- D1 backup -------------------------------------------------------------

/** The slice of Cloudflare's D1 binding used here. */
export interface D1Like {
  prepare(sql: string): { bind(...values: unknown[]): { run(): Promise<unknown> } }
}

export interface LeadContext {
  clientIp: string
  userAgent: string
  referrer: string
  country: string
  city: string
  region: string
  timezone: string
  asn?: number
}

/**
 * Writes the lead before Salesforce sees it. Returns its id, or null when
 * there is no database (local dev) or the write failed. Never throws: a failed
 * backup must not fail the submission.
 */
export async function saveLead(
  db: D1Like | undefined,
  lead: LeadData,
  context: LeadContext,
  ua: ParsedUserAgent,
): Promise<string | null> {
  if (!db) return null
  const id = crypto.randomUUID()
  // Second precision, no zone suffix: the same shape the live site writes, so
  // ORDER BY created_at stays chronological across both.
  const createdAt = new Date().toISOString().slice(0, 19)
  const fields: [string, unknown][] = [
    ['id', id],
    ['created_at', createdAt],
    ['first_name', lead.firstName],
    ['last_name', lead.lastName],
    ['email', lead.email],
    ['phone', lead.phone],
    ['nationality', lead.nationality || null],
    ['message', lead.message || null],
    ['project_name', lead.projectName || null],
    ['utm_source', lead.utmSource || null],
    ['utm_medium', lead.utmMedium || null],
    ['utm_campaign', lead.utmCampaign || null],
    ['utm_content', lead.utmContent || null],
    ['client_ip', context.clientIp || null],
    ['user_agent', context.userAgent || null],
    ['referrer', context.referrer || null],
    ['device_type', ua.deviceType || null],
    ['browser', ua.browser || null],
    ['browser_version', ua.browserVersion || null],
    ['os', ua.os || null],
    ['country', context.country || null],
    ['city', context.city || null],
    ['region', context.region || null],
    ['timezone', context.timezone || null],
    ['asn', context.asn ?? null],
  ]
  try {
    await db
      .prepare(
        `INSERT INTO leads (${fields.map(([c]) => c).join(', ')}) VALUES (${fields.map(() => '?').join(', ')})`,
      )
      .bind(...fields.map(([, v]) => v))
      .run()
    return id
  } catch (err) {
    console.error('[D1] Save failed:', err instanceof Error ? err.message : err)
    return null
  }
}

export type SalesforceOutcome =
  | { status: 'ok'; recordId: string | null }
  | { status: 'rejected' | 'error'; error: string }

/** Records what Salesforce did with a saved lead. Never throws. */
export async function recordOutcome(db: D1Like | undefined, id: string | null, outcome: SalesforceOutcome) {
  if (!db || !id) return
  try {
    await db
      .prepare('UPDATE leads SET salesforce_status = ?, salesforce_error = ?, salesforce_record_id = ? WHERE id = ?')
      .bind(
        outcome.status,
        outcome.status === 'ok' ? null : outcome.error.slice(0, 1000) || null,
        outcome.status === 'ok' ? outcome.recordId : null,
        id,
      )
      .run()
  } catch (err) {
    console.error('[D1] Outcome update failed:', err instanceof Error ? err.message : err, id)
  }
}

// --- Facebook Conversions API --------------------------------------------

async function sha256(value: string): Promise<string> {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(value))
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, '0')).join('')
}

/** A "Lead" event with the email and phone hashed, as Facebook requires. Never throws. */
export async function sendFacebookLead(pixelId: string, accessToken: string, email: string, phone: string) {
  try {
    const response = await fetch(`https://graph.facebook.com/v21.0/${pixelId}/events`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${accessToken}` },
      body: JSON.stringify({
        data: [
          {
            event_name: 'Lead',
            event_time: Math.floor(Date.now() / 1000),
            user_data: {
              em: [await sha256(email.trim().toLowerCase())],
              ph: [await sha256(phone.replace(/\D/g, ''))],
            },
            action_source: 'website',
          },
        ],
      }),
    })
    if (!response.ok) console.warn('Facebook Pixel failed (non-blocking):', await response.text())
  } catch (err) {
    console.warn('Facebook Pixel error (non-blocking):', err)
  }
}
