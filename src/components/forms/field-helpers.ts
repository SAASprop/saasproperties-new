/**
 * Helpers the forms share with their Field components — kept out of Field.tsx
 * so that file exports only a component and hot reload keeps working.
 */

/** The accessible wiring a field needs: its error, and whether it is required. */
export function fieldA11y(id: string, error: string | undefined, required = true) {
  return {
    'aria-invalid': error ? (true as const) : undefined,
    'aria-describedby': error ? `${id}-err` : undefined,
    ...(required ? { 'aria-required': true as const } : {}),
  }
}

/** The one email check both forms use. */
export const isEmail = (value: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value.trim())
