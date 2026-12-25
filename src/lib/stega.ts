/**
 * Visual editing's click-to-edit markers ("stega"): runs of invisible
 * characters at the end of a string, naming the document and field it came
 * from. They only exist in the Studio's Pages tab (see src/preview); outside it
 * these functions return their input unchanged.
 *
 * A marker breaks when split, trimmed or rejoined, and \s matches one of its
 * characters (U+FEFF), so code that splits text on whitespace takes the
 * markers off first and puts them back on the end.
 */
const MARKERS = /[\u200B-\u200D\u2060-\u2064\uFEFF]/g

/** Text and its markers apart. `markers` is "" outside the Pages tab. */
export function splitMarkers(value: string): { text: string; markers: string } {
  return { text: value.replace(MARKERS, ''), markers: (value.match(MARKERS) ?? []).join('') }
}

/** The text without markers, for places that show no editable content (the tab title). */
export function stripMarkers(value: string): string {
  return value.replace(MARKERS, '')
}
