import { splitMarkers } from '../lib/stega'

/**
 * Text that an intro animation splits (GSAP's SplitText), with visual
 * editing's markers (lib/stega) held in a span of their own. Each SplitText
 * over it passes `ignore: "[data-stega]"`, so the markers stay whole and the
 * text stays clickable in the Studio's Pages tab. Outside the Pages tab there
 * are no markers and this renders the text alone.
 */
export function Marked({ value }: { value: string }) {
  const { text, markers } = splitMarkers(value)
  return (
    <>
      {text}
      {markers && <span data-stega>{markers}</span>}
    </>
  )
}
