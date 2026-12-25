import { createContext, useContext } from 'react'
import type { Property } from './property'

/**
 * The property the page is showing. Set once by pages/PropertyPage; every
 * section beneath reads it from here rather than importing one property, so
 * the same components render every property.
 */
export const PropertyContext = createContext<Property | null>(null)

/** The property on show. Only valid inside a property page. */
export function useProperty(): Property {
  const property = useContext(PropertyContext)
  if (!property) throw new Error('useProperty: no property page above this component')
  return property
}

/** The property on show, or null outside a property page (the home page). */
export function useOptionalProperty(): Property | null {
  return useContext(PropertyContext)
}
