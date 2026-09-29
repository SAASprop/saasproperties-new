/**
 * Sending an enquiry — shared by every form on the site.
 *
 * There is no form backend yet (see PROPERTY.contact.endpoint). Until one is
 * configured, an enquiry is handed to the visitor's mail app as a pre-filled
 * draft, so a submit button is never a dead end. With an endpoint, it is posted
 * as JSON.
 *
 * Resolves `"done"` when the endpoint accepted it and `"handoff"` when a mail
 * draft was opened instead; rejects when the endpoint refused it.
 */
export async function sendEnquiry({
  endpoint,
  to,
  subject,
  lines,
  payload,
}: {
  endpoint: string | null
  /** The inbox the mail-draft fallback addresses. */
  to: string
  subject: string
  /** The mail draft's body, one line each; blank entries are dropped. */
  lines: (string | false | null | undefined)[]
  /** What the endpoint receives. */
  payload: Record<string, string>
}): Promise<'done' | 'handoff'> {
  if (!endpoint) {
    const body = lines.filter((line) => line !== false && line != null).join('\n')
    window.location.href = `mailto:${to}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`
    return 'handoff'
  }

  const response = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify(payload),
  })
  if (!response.ok) throw new Error(String(response.status))
  return 'done'
}

/**
 * A project the visitor asked about, carried to the Contact Us form.
 *
 * "Enquire" on the Our Projects grid sets it and moves to the Contact Us page;
 * the form there reads it for its opening line and then clears it, so it is
 * used once. Reading and clearing are separate so a form can read it while
 * creating its state — which React may do twice in development — and clear it
 * afterwards. Module state rather than the URL: it is a courtesy for the next
 * screen, not something to bookmark.
 */
let interest: string | null = null

export function setEnquiryInterest(name: string) {
  interest = name
}

export function peekEnquiryInterest(): string | null {
  return interest
}

export function clearEnquiryInterest() {
  interest = null
}
