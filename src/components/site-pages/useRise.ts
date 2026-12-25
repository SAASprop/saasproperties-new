import type { RefObject } from 'react'
import gsap from 'gsap'
import { useSectionReveal } from '../../lib/useSectionReveal'

/**
 * The company pages' entrance: everything marked data-sp="rise" lifts into
 * place as it nears the screen, a few at a time. Starts hidden through .sp-hide,
 * which reduced motion and the motion switch both turn off.
 */
export function useRise(root: RefObject<HTMLElement | null>) {
  useSectionReveal(root, (section) => {
    gsap.utils.toArray<HTMLElement>('[data-sp="rise"]', section).forEach((el, i) => {
      gsap.set(el, { visibility: 'visible' })
      gsap.from(el, {
        opacity: 0,
        y: 28,
        duration: 1.1,
        delay: (i % 3) * 0.08,
        ease: 'power3.out',
        scrollTrigger: { trigger: el, start: 'top 92%', once: true },
      })
    })
  })
}
