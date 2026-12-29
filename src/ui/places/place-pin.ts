import L from 'leaflet'
import type { NamedPlace } from '@/domains/places/domain'
import { placeIcon } from './place-icons'

/**
 * How a place is shown on the map: picked, under the mouse (on the map or in the list), or neither.
 */
export type PlaceHighlight = 'focused' | 'hovered' | 'plain'

/** What a pin needs to know of a place. */
export type PinnedPlace = Pick<NamedPlace, 'id' | 'name' | 'kind' | 'position' | 'approximatePosition'>

const WIDTH = 32
const HEIGHT = 42

/** The picked place ends up on top of the others, the hovered one just below it. */
const Z_INDEX_OFFSET: Record<PlaceHighlight, number> = { plain: 0, hovered: 10_000, focused: 20_000 }

/**
 * Whether there is a real mouse that hovers: on touch screens a tap would leave a pin or street stuck in the hover colour.
 */
export const canHover = () => window.matchMedia('(hover: hover) and (pointer: fine)').matches

/**
 * A pin with the icon of the place in it, its tip on the position of the place.
 * @param place - The place.
 * @param keyboard - Whether the keyboard reaches the pin; not needed next to a list of the same places.
 */
export function createPlacePin(place: PinnedPlace, keyboard = false) {
  const icon = L.divIcon({
    className: 'group',
    html: pinMarkup(place),
    iconSize: [WIDTH, HEIGHT],
    iconAnchor: [WIDTH / 2, HEIGHT - 1],
    tooltipAnchor: [0, -HEIGHT],
    popupAnchor: [0, -HEIGHT],
  })
  return L.marker([place.position.lat, place.position.lng], { icon, keyboard })
}

/**
 * Shows a pin as picked, hovered or neither.
 * @param pin - The pin, already on the map.
 * @param highlight - How the place is highlighted.
 */
export function highlightPlacePin(pin: L.Marker, highlight: PlaceHighlight) {
  // Leaflet positions the pin itself with a transform, so the colour and size are set on the drawing inside it.
  pin.getElement()?.setAttribute('data-highlight', highlight)
  pin.setZIndexOffset(Z_INDEX_OFFSET[highlight])
}

/** A place whose position is only roughly known gets a dashed outline. */
function pinMarkup(place: PinnedPlace) {
  const dash = place.approximatePosition ? 'stroke-dasharray="3 2.5"' : ''
  return `
    <svg aria-hidden="true" viewBox="0 0 ${WIDTH} ${HEIGHT}" class="size-full origin-bottom overflow-visible text-[#f6ecd4] drop-shadow-md transition-transform duration-150 [--pin:#7a5218] group-data-[highlight=focused]:scale-140 group-data-[highlight=focused]:[--pin:#a83a1a] group-data-[highlight=hovered]:scale-120 group-data-[highlight=hovered]:[--pin:#b8542c] motion-reduce:transition-none">
      <path d="M16 41C12 33 1.5 26 1.5 15.5a14.5 14.5 0 0 1 29 0C30.5 26 20 33 16 41z" fill="var(--pin)" stroke="#f1e6cc" stroke-width="1.5" ${dash}/>
      <g transform="translate(6.4 5.9) scale(.8)" fill="currentColor">${placeIcon(place)}</g>
    </svg>`
}
