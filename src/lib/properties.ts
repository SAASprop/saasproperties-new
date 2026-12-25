import type { SanityProperty } from './cms/property'
import { buildProperty, type FloorPlanRecord, type Property } from './property'

/**
 * Every property with a page, built from the Sanity snapshots in
 * src/content/sanity. Picked up by file, so a property published in the Studio
 * gets a page on the next build without an edit here.
 */
const records = import.meta.glob<SanityProperty>(
  ['../content/sanity/*.json', '!../content/sanity/index.json'],
  { eager: true, import: 'default' },
)

/**
 * Floor plans, for the properties that publish a floor-plan PDF. Written by
 * scripts/extract-floorplans.py, keyed by the same slug as the snapshot.
 */
const floorPlans = import.meta.glob<FloorPlanRecord>('../content/floorplans/*.json', {
  eager: true,
  import: 'default',
})
const slugOf = (path: string) => path.split('/').at(-1)!.replace(/\.json$/, '')
const bySlug = <T,>(files: Record<string, T>) =>
  new Map(Object.entries(files).map(([path, record]) => [slugOf(path), record]))
const plansBySlug = bySlug(floorPlans)

export const PROPERTIES: Property[] = Object.entries(records).map(([path, doc]) =>
  buildProperty(doc, plansBySlug.get(slugOf(path))),
)

/**
 * A property built from a snapshot other than the saved one: the Studio's
 * Pages tab passes the editor's draft through here (see src/preview).
 */
export function propertyFromSnapshot(doc: SanityProperty): Property {
  const slug = doc.pathname.split('/').filter(Boolean).at(-1) ?? ''
  return buildProperty(doc, plansBySlug.get(slug))
}

export function propertyByPath(path: string): Property | undefined {
  return PROPERTIES.find((property) => property.path === path)
}

/**
 * The property sections fall back to outside a property page. The home page
 * shows the enquiry section, and it has always shown Reem Eleven's there.
 */
export const DEFAULT_PROPERTY: Property =
  PROPERTIES.find((property) => property.slug === 'reem-eleven') ?? PROPERTIES[0]
