import { Locations } from './contact-page/Locations'
import { Faq } from './contact-page/Faq'
import { ContactFooter } from './ContactFooter'

/**
 * Everything on the Contact Us page beneath the contact section, as one lazy
 * chunk: the two sales galleries (whose maps load only as they near the
 * screen), the questions, and the footer.
 */
export default function ContactBelowFold() {
  return (
    <>
      <Locations />
      <Faq />
      <ContactFooter />
    </>
  )
}
