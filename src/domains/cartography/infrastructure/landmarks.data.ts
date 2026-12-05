import { circaYear, yearOf, type YearRange } from '@/domains/shared/domain'
import { placeById } from '@/domains/shared/infrastructure/gazetteer.data'
import type { Landmark, LandmarkKind } from '../domain'

const landmark = (id: string, placeId: string, kind: LandmarkKind, existence: YearRange, name: string, description: string): Landmark => {
  const place = placeById(placeId)
  return { id, name, kind, position: place.position, approximatePosition: place.approximate, existence, description }
}

export const LANDMARKS: readonly Landmark[] = [
  landmark('church', 'church', 'church', { from: yearOf(1323) },
    'Sint-Amanduskerk',
    'Gesticht in 1323, herbouwd in 1618 en 1865, in 1914 herleid tot haar muren en in 1922 opnieuw ingewijd.'),
  landmark('castle', 'castle', 'castle', { from: yearOf(1125), until: yearOf(1946) },
    'Kasteel van de baronnen',
    'Van een houten toren op een motte tot een omgracht stenen kasteel. Afgebroken in 1946; de buitengracht bleef bewaard.'),
  landmark('francis-chapel', 'francis-chapel', 'chapel', { from: circaYear(1750) },
    'Sint-Franciscuskapel',
    'Een 18de-eeuwse kapel net buiten de gracht, met een 14de-eeuwse altaarsteen uit de verdwenen kasteelkapel.'),
  landmark('chestnut', 'chestnut', 'nature', { from: circaYear(1750) },
    'De reuzenkastanjelaar',
    'Geplant in de 18de eeuw en beschermd sinds 1978: een stam van 8,42 m omtrek en 34 m hoog.'),
  landmark('village-green', 'village-green', 'building', { from: circaYear(750) },
    'De dries',
    'Het driehoekige dorpsplein waar de eerste huizen stonden. De vorm is vandaag nog herkenbaar.'),
  landmark('kebbinglei', 'kebbinglei', 'archaeology', { from: circaYear(-800), until: circaYear(-57) },
    'Boerderij uit de IJzertijd',
    'Opgravingen aan de Kebbinglei brachten een spieker, een maalsteen, spinklosjes en elf crematiegraven aan het licht.'),
  landmark('krekelenberg', 'krekelenberg', 'archaeology', { from: circaYear(750) },
    'Krekelenberg',
    'Een zandige verhevenheid met een kleine nederzetting vanaf de 8ste eeuw.'),
  landmark('broek', 'broek', 'nature', { from: circaYear(-5500) },
    'Blaasveldbroek',
    'Veenmoeras dat natuurgebied werd. Hier werden resten van mammoet en wolharige neushoorn gevonden.'),
  landmark('peat-ponds', 'peat-ponds', 'nature', { from: circaYear(1700) },
    'Putten van Lacourt',
    'Trapvormige vijvers, overgebleven na eeuwen turfsteken voor brandstof en stalstrooisel.'),
  landmark('veertienbunders-chapel', 'veertienbunders', 'chapel', { from: yearOf(1760) },
    'Veertienbunders',
    'Waar volgens de legende een Mariabeeld in het veen gevonden werd en een vijver weigerde te bevriezen.'),
  landmark('de-valk', 'de-valk', 'building', { from: circaYear(1700), until: yearOf(1798) },
    'Brouwerij De Valk',
    'Het bolwerk van de opstandelingen tegenover de kerk, in 1798 in brand geschoten door Franse kanonnen.'),
  landmark('bel-air', 'bel-air', 'castle', { from: yearOf(1810) },
    'Kasteel Bel-Air',
    'Jachtverblijf van burgemeester du Trieu, later cultureel centrum, binnenkort een coworkingruimte. Er staat een borstbeeld van Jan Neutjens.'),
  landmark('ten-berg', 'ten-berg', 'castle', { from: yearOf(1689) },
    'Kasteel Ten Berg',
    'Woonst van de burgemeesters Lefebvre. Afgebrand in 1914, herbouwd in 1921, later restaurant en dancing.'),
  landmark('heihoek-chapel', 'heihoek-chapel', 'chapel', { from: yearOf(1901) },
    'Kapel aan de Heihoek',
    'Een Mariakapel gebouwd door Petrus Bernaerts, beschermd als monument in 1998.'),
  landmark('war-memorial', 'war-memorial', 'memorial', { from: yearOf(1929) },
    'Oorlogsmonument',
    'Heilig Hartbeeld van Herman De Cuyper voor de gesneuvelden van 1914–1918.'),
]
