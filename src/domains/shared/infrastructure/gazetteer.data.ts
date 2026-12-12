import type { Coordinates, Place } from '@/domains/shared/domain'

const place = (id: string, name: string, position: Coordinates, approximate = false): Place =>
  ({ id, name, position, approximate })

/**
 * Every place the site knows the position of. The single source of coordinates for all bounded contexts.
 */
const PLACES: readonly Place[] = [
  place('church', 'Sint-Amanduskerk', { lat: 51.05632, lng: 4.37230 }),
  place('castle', 'Kasteel van de baronnen', { lat: 51.0539, lng: 4.3881 }),
  place('francis-chapel', 'Sint-Franciscuskapel', { lat: 51.05215, lng: 4.38756 }),
  place('chestnut', 'Tamme kastanjelaar', { lat: 51.05481, lng: 4.38745 }),
  place('village-green', 'De dries', { lat: 51.0559, lng: 4.3728 }, true),
  place('kebbinglei', 'Kebbinglei', { lat: 51.05743, lng: 4.37332 }, true),
  place('krekelenberg', 'Krekelenberg', { lat: 51.04685, lng: 4.38069 }, true),
  place('broek', 'Blaasveldbroek', { lat: 51.05963, lng: 4.39353 }),
  place('peat-ponds', 'Putten van Lacourt', { lat: 51.05471, lng: 4.39115 }),
  place('veertienbunders', 'Veertienbunders', { lat: 51.05796, lng: 4.38434 }, true),
  place('de-valk', 'Brouwerij De Valk', { lat: 51.0561, lng: 4.3727 }, true),
  place('van-roey', 'Brouwerij Van Roey', { lat: 51.0560, lng: 4.3735 }, true),
  place('bel-air', 'Kasteel Bel-Air', { lat: 51.05691, lng: 4.36993 }),
  place('ten-berg', 'Kasteel Ten Berg', { lat: 51.05001, lng: 4.37288 }),
  place('heihoek-chapel', 'Kapel aan de Heihoek', { lat: 51.0456, lng: 4.39161 }, true),
  place('war-memorial', 'Oorlogsmonument', { lat: 51.0565, lng: 4.3726 }, true),
  place('mechelsesteenweg', 'Mechelsesteenweg', { lat: 51.0516, lng: 4.3838 }, true),
  place('kasteelweg', 'Weg naar het kasteel', { lat: 51.0549, lng: 4.3810 }, true),
  place('canal', 'Willebroekse vaart', { lat: 51.0580, lng: 4.3620 }, true),
  place('scheyvaertshof', 'Scheyvaertshof', { lat: 51.06008, lng: 4.39308 }),
  place('hazewinkel', 'Hazewinkel', { lat: 51.06636, lng: 4.39010 }),
  place('molenhof', 'Molenhof', { lat: 51.0469, lng: 4.3830 }, true),
  place('kleine-heide', 'Kleine Heide', { lat: 51.0490, lng: 4.3967 }, true),
  place('rupel-dyke', 'Rupeldijk', { lat: 51.0790, lng: 4.3850 }, true),
]

/**
 * Looks up a place, failing loudly (and so failing the build) for an unknown id.
 * @param id - The place identifier.
 */
export const placeById = (id: string): Place => {
  const found = PLACES.find(candidate => candidate.id === id)
  if (!found) {
    throw new Error(`Unknown place: ${id}`)
  }
  return found
}
