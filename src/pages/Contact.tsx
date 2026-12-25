import { lazy } from 'react'
import { PageShell } from '../components/PageShell'
import { ScrollStory } from '../components/scroll-story'
import { ContactSection } from '../components/contact-page/ContactSection'
import { CONTACT_NAV } from '../lib/content'
import { useContactPage } from '../lib/contact-page'
import { useDocumentTitle } from '../lib/useDocumentTitle'

/** Split at the page, because each page has its own chunk to fetch. */
const ContactBelowFold = lazy(() => import('../components/ContactBelowFold'))

/**
 * Contact Us — how to reach the house, and where to find it.
 *
 * The hero is the shared inner-page hero, as on Our Projects, so the two inner
 * pages open the same way. The contact section renders with it rather than in
 * the lazy chunk: at two-thirds of a screen the hero leaves it in view on
 * arrival, and it should not pop in under the visitor's eye.
 */
export default function Contact() {
  const page = useContactPage()
  useDocumentTitle(page.title)

  return (
    <PageShell
      navLinks={CONTACT_NAV}
      hero={
        <>
          <ScrollStory content={page.hero} />
          <ContactSection />
        </>
      }
      belowFold={<ContactBelowFold />}
    />
  )
}
