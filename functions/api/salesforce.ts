/**
 * POST /api/salesforce: the endpoint every lead form on the site posts to.
 *
 * A Cloudflare Pages Function. It is the live site's endpoint
 * (saasproperties-astro, src/pages/api/salesforce.ts) moved to this site, with
 * the same steps in the same order:
 *
 *   1. Turnstile: the visitor is a person.
 *   2. Validation: the same rules, the same field names.
 *   3. A backup row in D1, written before Salesforce is asked.
 *   4. The lead to Salesforce: OAuth client credentials, one retry on 401.
 *   5. The outcome on the backup row, so a lost lead is visible.
 *   6. A Facebook Conversions API "Lead" event.
 *
 * Its replies are the same JSON shape ({ success, message, errors, type }),
 * which the browser side (src/lib/lead.ts) reads.
 *
 * Secrets and settings are environment variables on the Pages project. They
 * are listed in the README under "Form submissions".
 */
import {
  buildSalesforceLeadPayload,
  validateLeadForm,
} from '../../server/lead/lead-form'
import {
  extractRecordId,
  extractSalesforceError,
  submitSalesforceLead,
} from '../../server/lead/salesforce'
import {
  recordOutcome,
  saveLead,
  sendFacebookLead,
  verifyTurnstile,
  type D1Like,
} from '../../server/lead/side-effects'
import { parseUserAgent } from '../../server/lead/user-agent'

interface Env {
  SF_TOKEN_URL?: string
  SF_LEAD_ENDPOINT?: string
  SF_CLIENT_ID?: string
  SF_CLIENT_SECRET?: string
  TURNSTILE_SECRET?: string
  /** Optional: without them the Facebook event is skipped. */
  FACEBOOK_PIXEL_ID?: string
  FACEBOOK_TOKEN?: string
  /**
   * Other sites allowed to post here, comma-separated origins, e.g.
   * "https://saasprop.github.io". The site's own origin is always allowed.
   */
  ALLOWED_ORIGINS?: string
  /** The D1 backup. Optional: without it leads go straight to Salesforce. */
  DB?: D1Like
}

/** The parts of a Pages Function's context used here. */
interface Context {
  request: Request & { cf?: Record<string, unknown> }
  env: Env
  waitUntil(promise: Promise<unknown>): void
}

type ErrorType =
  | 'server_error'
  | 'client_error'
  | 'validation_error'
  | 'verification_missing'
  | 'bot_detected'
  | 'salesforce_error'
  | 'forbidden'

// --- Origins ----------------------------------------------------------------

/** The origin allowed to read this reply, or null when the caller is not allowed. */
function allowedOrigin(request: Request, env: Env): string | null {
  const origin = request.headers.get('Origin')
  // No Origin header: not a browser cross-site request (curl, a server). Turnstile still applies.
  if (!origin) return new URL(request.url).origin
  if (origin === new URL(request.url).origin) return origin
  const extra = (env.ALLOWED_ORIGINS ?? '')
    .split(',')
    .map((o) => o.trim().replace(/\/+$/, ''))
    .filter(Boolean)
  // Local development: the Vite dev server posting to a deployed endpoint.
  if (/^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin) && extra.includes('http://localhost')) return origin
  return extra.includes(origin) ? origin : null
}

function cors(origin: string | null): Record<string, string> {
  return origin
    ? {
        'Access-Control-Allow-Origin': origin,
        'Access-Control-Allow-Methods': 'POST, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type, Accept',
        'Access-Control-Max-Age': '86400',
        Vary: 'Origin',
      }
    : { Vary: 'Origin' }
}

// --- Replies ----------------------------------------------------------------

function reply(origin: string | null, status: number, body: Record<string, unknown>) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store', ...cors(origin) },
  })
}

const fail = (
  origin: string | null,
  status: number,
  type: ErrorType,
  message: string,
  errors: string[] = [message],
  extra: Record<string, unknown> = {},
) => reply(origin, status, { success: false, message, errors, type, ...extra })

// --- Handlers ---------------------------------------------------------------

export const onRequestOptions = ({ request, env }: Context) =>
  new Response(null, { status: 204, headers: cors(allowedOrigin(request, env)) })

export async function onRequestPost({ request, env, waitUntil }: Context): Promise<Response> {
  const origin = allowedOrigin(request, env)
  if (!origin) return fail(null, 403, 'forbidden', 'This site may not submit to this form.')

  const { SF_TOKEN_URL, SF_LEAD_ENDPOINT, SF_CLIENT_ID, SF_CLIENT_SECRET, TURNSTILE_SECRET } = env
  if (!SF_TOKEN_URL || !SF_LEAD_ENDPOINT || !SF_CLIENT_ID || !SF_CLIENT_SECRET || !TURNSTILE_SECRET) {
    console.error('Lead endpoint is missing one of SF_TOKEN_URL, SF_LEAD_ENDPOINT, SF_CLIENT_ID, SF_CLIENT_SECRET, TURNSTILE_SECRET.')
    return fail(origin, 500, 'server_error', 'Server configuration error. Please contact support.')
  }

  let form: FormData
  try {
    form = await request.formData()
  } catch {
    return fail(origin, 400, 'client_error', 'Invalid form data. Please try again.')
  }

  // The hidden field only a bot fills in. Answered as if it worked, so the bot learns nothing.
  if (String(form.get('website') ?? '').trim()) {
    return reply(origin, 200, { success: true, message: 'Submission successful!' })
  }

  const clientIp = request.headers.get('cf-connecting-ip') || request.headers.get('x-forwarded-for') || 'unknown'

  const token = String(form.get('cf-turnstile-response') ?? '').trim()
  if (!token) {
    return fail(origin, 403, 'verification_missing', 'Verification required. Please refresh and try again.')
  }
  const turnstile = await verifyTurnstile(token, TURNSTILE_SECRET, clientIp)
  if (!turnstile.success) {
    console.warn('Turnstile verification failed for IP:', clientIp, 'Error codes:', turnstile.errorCodes)
    return fail(origin, 403, 'bot_detected', 'Verification failed. Please refresh and try again.')
  }

  const { errors, data } = validateLeadForm(form)
  if (!data) return fail(origin, 422, 'validation_error', 'Please correct the highlighted fields.', errors)

  const cf = request.cf ?? {}
  const userAgent = request.headers.get('user-agent') || ''
  const leadId = await saveLead(
    env.DB,
    data,
    {
      clientIp,
      userAgent,
      referrer: request.headers.get('referer') || '',
      country: String(cf.country ?? ''),
      city: String(cf.city ?? ''),
      region: String(cf.region ?? ''),
      timezone: String(cf.timezone ?? ''),
      asn: typeof cf.asn === 'number' ? cf.asn : undefined,
    },
    parseUserAgent(userAgent),
  )

  let result
  try {
    result = await submitSalesforceLead(
      {
        tokenUrl: SF_TOKEN_URL,
        clientId: SF_CLIENT_ID,
        clientSecret: SF_CLIENT_SECRET,
        leadEndpoint: SF_LEAD_ENDPOINT,
      },
      buildSalesforceLeadPayload(data),
    )
  } catch (err) {
    const error = err instanceof Error ? err.message : String(err)
    console.error('Salesforce submission failed:', error)
    await recordOutcome(env.DB, leadId, { status: 'error', error })
    return fail(origin, 500, 'server_error', 'Unable to connect to CRM. Please try again later.')
  }

  if (!result.ok) {
    console.error('Salesforce lead submission failed:', result.status, result.body)
    await recordOutcome(env.DB, leadId, { status: 'rejected', error: `${result.status}: ${result.body}` })
    const { message, errors: sfErrors } = extractSalesforceError(result.parsedError)
    return fail(origin, 400, 'salesforce_error', message, sfErrors, { status: result.status })
  }

  await recordOutcome(env.DB, leadId, { status: 'ok', recordId: extractRecordId(result.body) })

  // After the reply rather than before it: the visitor need not wait on Facebook.
  if (env.FACEBOOK_PIXEL_ID && env.FACEBOOK_TOKEN) {
    waitUntil(sendFacebookLead(env.FACEBOOK_PIXEL_ID, env.FACEBOOK_TOKEN, data.email, data.phone))
  }

  return reply(origin, 200, { success: true, message: 'Submission successful!' })
}
