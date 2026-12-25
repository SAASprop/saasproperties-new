import { createContext, useContext } from 'react'

/**
 * Whether the page has started fading in (lib/page-transition).
 *
 * Entrance animations need this: one started before the page is mounted and
 * painted would play out under the dark sheet, and the visitor would arrive to
 * an already-finished hero.
 *
 * The provider lives in components/RevealProvider so that this module exports no
 * components — otherwise it breaks fast refresh for everything importing it.
 */
export const RevealContext = createContext(false)

export function useRevealed(): boolean {
  return useContext(RevealContext)
}
