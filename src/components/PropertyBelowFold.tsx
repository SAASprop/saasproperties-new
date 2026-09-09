import { Overview } from './Overview'
import { PropertyStats } from './PropertyStats'
import { Features } from './Features'
import { Gallery } from './Gallery'
import { FloorPlans } from './FloorPlans'
import { Location } from './Location'
import { Contact } from './Contact'
import { ContactFooter } from './ContactFooter'

/**
 * Every section beneath the hero, as one lazy chunk.
 *
 * This file exists only to give the code splitter a boundary to cut on — see
 * the `lazy()` call in pages/ReemEleven. The order here is the page's order, so
 * this is also the quickest place to read what the page is made of.
 *
 * The Legacy timeline used to sit between the stats and the amenities. It is the
 * company's history rather than this building's, so it moved to the home page;
 * Overview and PropertyStats already carry the project's own framing, so the run
 * from stats straight into amenities reads without it.
 */
export default function PropertyBelowFold() {
  return (
    <>
      <Overview />
      <PropertyStats />
      <Features />
      <Gallery />
      <FloorPlans />
      <Location />
      <Contact />
      <ContactFooter />
    </>
  )
}
