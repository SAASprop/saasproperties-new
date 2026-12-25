import { AboutGallery, AboutPillars } from './site-pages/AboutSections'
import { Timeline } from './Timeline'
import { ContactFooter } from './ContactFooter'

/** About Us beneath the overview, as one lazy chunk. */
export default function AboutBelowFold() {
  return (
    <>
      <AboutPillars />
      <AboutGallery />
      <Timeline />
      <ContactFooter />
    </>
  )
}
