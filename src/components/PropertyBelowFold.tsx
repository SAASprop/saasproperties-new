import { Overview } from './Overview'
import { PropertyStats } from './PropertyStats'
import { Features } from './Features'
import { Gallery } from './Gallery'
import { FloorPlans } from './FloorPlans'
import { Location } from './Location'
import { Contact } from './Contact'
import { ContactFooter } from './ContactFooter'
import { useProperty } from '../lib/property-context'
import { sectionsOf } from '../lib/property'

/**
 * Every section beneath the hero, as one lazy chunk.
 *
 * This file exists only to give the code splitter a boundary to cut on — see
 * the `lazy()` call in pages/PropertyPage. The order here is the page's order, so
 * this is also the quickest place to read what the page is made of.
 *
 * A section the property has nothing to show in is left out rather than
 * rendered empty: most properties have no floor plans, a few no documents.
 *
 * The Legacy timeline used to sit between the stats and the amenities. It is the
 * company's history rather than this building's, so it moved to the home page;
 * Overview and PropertyStats already carry the project's own framing, so the run
 * from stats straight into amenities reads without it.
 */
export default function PropertyBelowFold() {
  const has = sectionsOf(useProperty())

  return (
    <>
      <Overview />
      {has.stats && <PropertyStats />}
      {has.features && <Features />}
      {has.gallery && <Gallery />}
      {has.floorPlans && <FloorPlans />}
      {has.location && <Location />}
      <Contact />
      <ContactFooter />
    </>
  )
}
