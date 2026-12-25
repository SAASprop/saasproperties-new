import type { Country } from './countries'

/**
 * What a nationality is sent to Salesforce as.
 *
 * The live site's forms send the country's name exactly as countries-list 3.1
 * wrote it, with one exception (Syria, below), and Salesforce accepts those
 * names. The list this site shows is newer and prettier: it restores accents
 * and uses the current official names. Either difference could leave a lead
 * with a nationality that matches nothing in the CRM. So the picker shows the
 * names visitors expect, and these are the names sent: the strings the live
 * site has always sent for the same countries. Countries not listed here are
 * written the same on both sites.
 *
 * Check this table if the CRM's nationality values ever change.
 */
const SENT_AS: Readonly<Record<string, string>> = {
  ax: 'Aland',
  bl: 'Saint Barthelemy',
  ci: 'Ivory Coast',
  cv: 'Cape Verde',
  cw: 'Curacao',
  cz: 'Czech Republic',
  mm: 'Myanmar (Burma)',
  re: 'Reunion',
  st: 'Sao Tome and Principe',
  tl: 'East Timor',
  tr: 'Turkey',
  // Shown with the same name it is sent as. The live site changed "Syria" to
  // this for Salesforce.
  sy: 'Syrian Arab Republic',
}

/**
 * Ascension Island and Tristan da Cunha have their own calling codes, so the
 * phone picker needs them. They are not nationalities, and the live site never
 * offered them, so Salesforce has no value for them.
 */
export const NOT_A_NATIONALITY: ReadonlySet<string> = new Set(['ac', 'ta'])

/** The nationality as Salesforce expects it, or "" when none was chosen. */
export function nationalityForCrm(country: Country | null): string {
  if (!country || NOT_A_NATIONALITY.has(country.iso)) return ''
  return SENT_AS[country.iso] ?? country.name
}
