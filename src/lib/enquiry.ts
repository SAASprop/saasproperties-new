/**
 * Opens the visitor's mail app with an enquiry drafted to the sales inbox.
 *
 * The fallback for a build with no lead endpoint (see lib/lead.ts), so a
 * submit button is never a dead end. Blank lines are kept; `false`, null and
 * undefined entries are dropped.
 */
export function openMailDraft(to: string, subject: string, lines: (string | false | null | undefined)[]) {
  const body = lines.filter((line) => line !== false && line != null).join('\n')
  window.location.href = `mailto:${to}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`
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
