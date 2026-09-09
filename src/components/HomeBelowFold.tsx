import { Introduction } from './home/Introduction'
import { Timeline } from './Timeline'
import { Developments } from './home/Developments'
import { Vision } from './home/Vision'
import { Contact } from './Contact'
import { ContactFooter } from './ContactFooter'

/**
 * Everything on the home page beneath the hero, as one lazy chunk.
 *
 * The same split the property page uses, for the same reason: the hero is all a
 * visitor can see on arrival, and the rest should not sit between the browser
 * and the first paint. See the `lazy()` call in pages/Home.
 *
 * The order is the argument the page makes — who we are, what we have done,
 * what we hold to, then the ask. "Why the island" used to sit between the
 * philosophy and the enquiry; it argued the location, which the Legacy timeline
 * and the developments already do, and the page reads tighter without it. `Timeline` is the Legacy section
 * moved off the Reem Eleven page: it is company history, and it reads as the
 * proof behind the introduction above it.
 *
 * Contact and ContactFooter are the property page's own components, unchanged.
 * Contact takes a `source` so an enquiry raised here is distinguishable from one
 * raised on the property page.
 */
export default function HomeBelowFold() {
  return (
    <>
      <Introduction />
      <Timeline />
      <Developments />
      <Vision />
      <Contact source="Home page" />
      <ContactFooter />
    </>
  )
}
