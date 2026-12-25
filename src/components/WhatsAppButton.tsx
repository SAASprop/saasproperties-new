import { useEffect, useState } from 'react'
import { BRAND, usePhoneLine } from '../lib/content'
import { useRevealed } from '../lib/reveal'
import { SocialGlyph } from './Contact/SocialGlyph'
import './whatsapp-button.css'

/**
 * The opening line of the chat, filled in for the visitor. A blank WhatsApp
 * window is a small wall to get over; a sentence they can simply send is not.
 *
 * TODO(copy): confirm the wording with the sales team.
 */
const GREETING = 'Hello SAAS Properties, I would like to know more about your projects.'

/**
 * A floating WhatsApp button, bottom left.
 *
 * Bottom left because the bottom right already belongs to the Tawk.to chat
 * bubble, and two floating buttons stacked in one corner read as clutter.
 *
 * It is WhatsApp's own green rather than the site's champagne: this is a mark
 * people scan for, and a restyled one has to be read before it is recognised.
 * Everything around it — the label, the shadow, the pace of the pulse — is the
 * site's own, so it belongs to the page rather than sitting on top of it.
 *
 * It stays out of the hero's opening frame and rises in once the visitor starts
 * scrolling. The hero's bottom-left corner is where its title and its "Scroll
 * to explore" cue sit — on a phone the button landed squarely on the cue — and
 * the opening film reads best with nothing pinned over it. By the time someone
 * has scrolled a third of a screen they are reading, which is when an offer to
 * talk is welcome rather than in the way.
 */
export function WhatsAppButton() {
  const phone = usePhoneLine()
  const revealed = useRevealed()
  const [past, setPast] = useState(false)

  useEffect(() => {
    let frame = 0
    const measure = () => {
      frame = 0
      setPast(window.scrollY > window.innerHeight * 0.3)
    }
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(measure)
    }
    measure()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll, { passive: true })
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [])
  const href = `https://wa.me/${phone.whatsapp}?text=${encodeURIComponent(GREETING)}`

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="wa-float"
      data-ready={revealed && past ? 'true' : 'false'}
      aria-label={`Chat with ${BRAND.name} Properties on WhatsApp (opens in a new tab)`}
    >
      <span className="wa-float-disc" aria-hidden="true">
        <SocialGlyph icon="whatsapp" className="wa-float-glyph" />
      </span>
      <span className="wa-float-label" aria-hidden="true">
        Chat on WhatsApp
      </span>
    </a>
  )
}
