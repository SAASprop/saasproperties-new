import { useRef } from 'react'
import gsap from 'gsap'
import { useContactDetails } from '../../lib/contact-page'
import { useSectionReveal } from '../../lib/useSectionReveal'
import { ContactForm } from './ContactForm'
import { FormPanel } from '../forms/PanelParts'
import { Hours } from './Hours'
import './styles.css'

/**
 * Reach out to us: the ways in, and the form.
 *
 * Two columns with a job each. On the left, the details someone came to the
 * page for — set as a specification sheet, label against value on hairlines,
 * so the number and the inbox can be found at a glance and copied without
 * reading a paragraph. On the right, the form, in the same glass panel as the
 * Register Your Interest form, so the site's two forms read as one design.
 *
 * `id="contact"` because this is what Contact Us in the bar lands on, as it
 * does on the other pages.
 */
export function ContactSection() {
  const contact = useContactDetails()
  const root = useRef<HTMLElement>(null)

  useSectionReveal(root, (section) => {
    gsap.utils.toArray<HTMLElement>('[data-cp="rise"]', section).forEach((el, i) => {
      gsap.set(el, { visibility: 'visible' })
      gsap.from(el, {
        opacity: 0,
        y: 28,
        duration: 1.1,
        delay: (i % 4) * 0.07,
        ease: 'power3.out',
        scrollTrigger: { trigger: el, start: 'top 90%', once: true },
      })
    })
  })

  return (
    <section id="contact" ref={root} className="cp-section cp-contact" aria-labelledby="cp-contact-heading">
      <div className="mx-auto max-w-[1600px] px-5 md:px-[3.75rem]">
        <div className="cp-contact-grid">
          <div className="cp-contact-aside">
            <p data-cp="rise" className="cp-hide eyebrow">
              {contact.caption}
            </p>
            <h2 id="cp-contact-heading" data-cp="rise" className="cp-hide cp-heading font-display">
              {contact.heading}
            </h2>
            <p data-cp="rise" className="cp-hide cp-intro">
              {contact.intro}
            </p>

            <dl id="contact-details" data-cp="rise" className="cp-hide cp-sheet">
              <div className="cp-sheet-row">
                <dt className="cp-sheet-label">Phone</dt>
                <dd className="cp-sheet-value">
                  <a href={`tel:${contact.phone.tel}`} className="cp-bigline font-display">
                    {contact.phone.display}
                  </a>
                </dd>
              </div>
              <div className="cp-sheet-row">
                <dt className="cp-sheet-label">Email</dt>
                <dd className="cp-sheet-value">
                  <a href={`mailto:${contact.email.address}`} className="cp-bigline font-display">
                    {contact.email.display}
                  </a>
                </dd>
              </div>
              <div className="cp-sheet-row">
                <dt className="cp-sheet-label">Working hours</dt>
                <dd className="cp-sheet-value">
                  <Hours hours={contact.hours} />
                </dd>
              </div>
            </dl>
          </div>

          <div data-cp="rise" className="cp-hide cp-contact-form">
            <FormPanel>
              <ContactForm />
            </FormPanel>
          </div>
        </div>
      </div>
    </section>
  )
}
