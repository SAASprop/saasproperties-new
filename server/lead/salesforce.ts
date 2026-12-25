/**
 * Salesforce OAuth 2.0 (client credentials) and lead submission.
 *
 * Ported from the live site (saasproperties-astro, src/utils/salesforce.ts), and
 * the same in behaviour: the token is cached per isolate with a 10% margin, and
 * one 401 refreshes it and retries.
 */

export interface SalesforceConfig {
  tokenUrl: string
  clientId: string
  clientSecret: string
  leadEndpoint: string
}

export interface SalesforceResult {
  ok: boolean
  status: number
  body: string
  parsedError?: unknown
}

let cachedToken: { value: string; expiresAt: number } | null = null

async function getToken(config: SalesforceConfig): Promise<string> {
  if (cachedToken && cachedToken.expiresAt > Date.now()) return cachedToken.value

  const response = await fetch(config.tokenUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      grant_type: 'client_credentials',
      client_id: config.clientId,
      client_secret: config.clientSecret,
    }),
  })

  if (!response.ok) {
    console.error('Salesforce OAuth failed:', response.status, await response.text())
    throw new Error(`Salesforce authentication failed (${response.status}).`)
  }

  const data = (await response.json()) as { access_token: string; expires_in?: number }
  cachedToken = {
    value: data.access_token,
    expiresAt: Date.now() + (data.expires_in ?? 7200) * 1000 * 0.9,
  }
  return data.access_token
}

export async function submitSalesforceLead(
  config: SalesforceConfig,
  lead: Record<string, unknown>,
): Promise<SalesforceResult> {
  const post = (token: string) =>
    fetch(config.leadEndpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify(lead),
    })

  let response = await post(await getToken(config))
  if (response.status === 401) {
    console.warn('Salesforce 401 — refreshing token and retrying.')
    cachedToken = null
    response = await post(await getToken(config))
  }

  const body = await response.text()
  let parsedError: unknown = null
  if (!response.ok) {
    try {
      parsedError = JSON.parse(body)
    } catch {
      // Not JSON; the raw body is still returned.
    }
  }
  return { ok: response.ok, status: response.status, body, parsedError }
}

/** A message a visitor can read, out of a Salesforce error body. */
export function extractSalesforceError(parsedError: unknown): { message: string; errors: string[] } {
  const e = (parsedError ?? {}) as { errors?: unknown; message?: unknown }
  const list = Array.isArray(e.errors) ? e.errors.filter((x): x is string => typeof x === 'string') : []
  const message =
    list[0] || (typeof e.message === 'string' && e.message) || 'Unable to submit your enquiry to our CRM.'
  return { message, errors: list.length > 0 ? list : [message] }
}

/** The Lead_Interest__c Id from a successful response, so a backup row can be traced to it. */
export function extractRecordId(body: string): string | null {
  try {
    return (JSON.parse(body) as { recordId?: string }).recordId ?? null
  } catch {
    return null
  }
}
