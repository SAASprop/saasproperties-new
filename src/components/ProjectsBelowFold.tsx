import { ContactFooter } from './ContactFooter'

/**
 * Everything on the Our Projects page beneath the grid, as one lazy chunk.
 *
 * Only the footer now: the enquiry form moved to the Contact Us page, which
 * every "Enquire" on the grid and Contact Us in the bar lead to.
 */
export default function ProjectsBelowFold() {
  return <ContactFooter />
}
