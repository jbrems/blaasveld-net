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
  place('veertienbunders-chapel', 'Kapel van de Veertienbunders', { lat: 51.05846, lng: 4.38436 }),
  place('de-valk', 'Brouwerij De Valk', { lat: 51.0561, lng: 4.3727 }, true),
  // On the corner of the Mechelsesteenweg and the Wouters-Lefebvreplein, next to Cambrinus.
  place('van-roey', 'Brouwerij Van Roey', { lat: 51.0553, lng: 4.3723 }, true),
  place('bel-air', 'Kasteel Bel-Air', { lat: 51.05691, lng: 4.36993 }),
  place('ten-berg', 'Kasteel Ten Berg', { lat: 51.05001, lng: 4.37288 }),
  place('ten-berg-chapel', 'Kapel van Onze-Lieve-Vrouw ten Berg', { lat: 51.04906, lng: 4.37409 }),
  place('heihoek', 'Heihoek', { lat: 51.0456, lng: 4.39161 }, true),
  place('heihoek-chapel', 'Kapel aan de Heihoek', { lat: 51.04409, lng: 4.39093 }),
  // The inventory places the memorial south-west of the church; no survey gives the exact spot.
  place('war-memorial', 'Oorlogsmonument', { lat: 51.05621, lng: 4.37187 }),
  place('mechelsesteenweg', 'Mechelsesteenweg', { lat: 51.0516, lng: 4.3838 }, true),
  place('kasteelweg', 'Weg naar het kasteel', { lat: 51.0549, lng: 4.3810 }, true),
  place('canal', 'Willebroekse vaart', { lat: 51.0580, lng: 4.3620 }, true),
  place('scheyvaertshof', 'Scheyvaertshof', { lat: 51.06008, lng: 4.39308 }),
  place('hazewinkel', 'Hazewinkel', { lat: 51.06636, lng: 4.39010 }),
  place('molenhof', 'Molenhof', { lat: 51.0469, lng: 4.3830 }, true),
  place('kleine-heide', 'Kleine Heide', { lat: 51.0490, lng: 4.3967 }, true),
  place('rupel-dyke', 'Rupeldijk', { lat: 51.0790, lng: 4.3850 }, true),
  place('town-hall', 'Oud gemeentehuis', { lat: 51.05624, lng: 4.37123 }),
  place('parsonage', 'Pastorij', { lat: 51.05607, lng: 4.37130 }),
  place('broekventje', 'Broekventje', { lat: 51.05631, lng: 4.37329 }),
  place('sint-joris', 'Sint-Jorisschool', { lat: 51.05251, lng: 4.37117 }),
  place('football', 'Sportcomplex De Kebbingen', { lat: 51.05987, lng: 4.37683 }),
  place('vredesbrug', 'Vredesbrug', { lat: 51.05985, lng: 4.36360 }),
  // The churchyard surrounds the church; the dot sits on its east side so it does not hide the church.
  place('churchyard', 'Kerkhof', { lat: 51.05622, lng: 4.37275 }, true),
  place('neutjens-bust', 'Borstbeeld van Jan Neutjens', { lat: 51.05709, lng: 4.37005 }),
  place('bel-air-bunkers', 'Duitse bunkers in het park van Bel-Air', { lat: 51.05590, lng: 4.36900 }),
  // No survey gives number 249; it lies between numbers 245 and 286.
  place('de-cuyper-house', 'Huis van Herman De Cuyper', { lat: 51.0506, lng: 4.3731 }, true),
  place('station', 'Station Blaasveld', { lat: 51.0564, lng: 4.3756 }, true),
  place('basketball', 'Basketpleintje bij de kerk', { lat: 51.05585, lng: 4.37230 }),
  place('nuchtere-kalf', 'Het Nuchtere Kalf', { lat: 51.0473, lng: 4.3796 }, true),
  place('withuis', 'Het Withuis', { lat: 51.05687, lng: 4.37167 }),
  // Old postcards put the Rubenszaal on the Mechelsesteenweg; the new Rubenspark (numbers 286-290) probably took its name.
  place('rubenszaal', 'Rubenszaal', { lat: 51.05073, lng: 4.37251 }, true),
  // The Grote Markt of each town.
  place('mechelen', 'Mechelen', { lat: 51.02829, lng: 4.48003 }),
  place('dendermonde', 'Dendermonde', { lat: 51.03102, lng: 4.09807 }),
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
