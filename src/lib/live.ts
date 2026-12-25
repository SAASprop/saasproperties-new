/**
 * The Studio's Pages tab (Tinloof's pages plugin, around Sanity's Presentation
 * tool) shows the site in a frame and edits it live. This is the site's side
 * of that, as far as the main bundle needs to know: whether it is in that
 * frame, and a context the preview code (src/preview, loaded only there) fills
 * in. Everywhere else the context is empty and pages render their saved
 * content, so visitors download none of it.
 */
import { createContext, useContext, type ComponentType, type ReactNode } from 'react'
import type { Property } from './property'

/**
 * In a frame. public/_headers sends X-Frame-Options: SAMEORIGIN, so the only
 * page that can frame the site is one of its own, and the only one that does
 * is the Studio's Pages tab.
 */
export function inPresentation(): boolean {
  try {
    return window.self !== window.top
  } catch {
    // A cross-origin parent throws on access: still a frame.
    return true
  }
}

export interface LiveApi {
  /** Renders its children with the property as the editor's drafts have it. */
  Property: ComponentType<{ property: Property; children: (property: Property) => ReactNode }>
}

export const LiveContext = createContext<LiveApi | null>(null)

/** The live API inside the Pages tab, null everywhere else. */
export function useLive(): LiveApi | null {
  return useContext(LiveContext)
}
