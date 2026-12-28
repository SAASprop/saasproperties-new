/**
 * A Google map embed that shows the red pin.
 *
 * The maps in Sanity are Google's "Share → Embed a map" links
 * (`maps/embed?pb=…`). Each names a place, by its Google id and its name, but
 * Google no longer draws a marker on those embeds: the map frames the area and
 * nothing says which building is the one. And the map is centred off the place
 * (to leave room for the card Google used to show), so pinning the centre would
 * put the pin on the wrong block.
 *
 * Google's keyless embed (`maps?q=…&output=embed`) still drops the pin and the
 * place card. Searched by the place's own name with its id (`ftid`) alongside,
 * it lands on the same listing the editor picked. A link that names no place,
 * or isn't one of these, is returned as it is: Sanity keeps the original, and
 * editors keep pasting the link Google gives them.
 */
const PLACE = /!1s(0x[0-9a-f]+(?:%3A|:)0x[0-9a-f]+)!2s([^!]+)/i

export function pinnedMapEmbed(url: string): string {
  if (!url.startsWith('https://www.google.com/maps/embed?pb=')) return url
  const place = PLACE.exec(url)
  if (!place) return url
  let id: string
  let name: string
  try {
    id = decodeURIComponent(place[1])
    name = decodeURIComponent(place[2].replace(/\+/g, ' '))
  } catch {
    return url
  }
  const english = /!1sen!/.test(url) ? '&hl=en' : ''
  return `https://maps.google.com/maps?q=${encodeURIComponent(name)}&ftid=${id}&z=16${english}&output=embed`
}
