// Every source the site uses more than once. The facts taken from them are kept in docs/research.
import type { Source } from '../domain'

const WILLEBROEK_PDF = 'https://www.willebroek.be/sites/default/files/public/'

export const HET_VERHAAL: Source = {
  label: 'Gemeente Willebroek, "900 jaar Blaasveld" deel 1: Het verhaal van Blaasveld (2025)',
  short: '900 jaar Blaasveld, deel 1',
  url: `${WILLEBROEK_PDF}900%20jaar%20Blaasveld%20-%20deel%201%20-%20Het%20verhaal%20van%20Blaasveld%2C%20een%20reis%20doorheen%20de%20tijd%20-%20website.pdf`,
}

export const KENT_U_ZE_NOG: Source = {
  label: 'Gemeente Willebroek, "900 jaar Blaasveld" deel 2: Kent u ze nog? (2025)',
  short: '900 jaar Blaasveld, deel 2',
  url: `${WILLEBROEK_PDF}900%20jaar%20Blaasveld%20-%20deel%202%20-%20Kent%20u%20ze%20nog_web.pdf`,
}

export const HET_LEVEN_ZOALS_HET_WAS: Source = {
  label: 'Gemeente Willebroek, "900 jaar Blaasveld" deel 3: Blaasveld, het leven zoals het was (2025)',
  short: '900 jaar Blaasveld, deel 3',
  url: `${WILLEBROEK_PDF}900%20jaar%20Blaasveld%20-%20deel%203%20-%20website-hr.pdf`,
}

export const OORLOG_EN_RAMPSPOED: Source = {
  label: 'Gemeente Willebroek, "900 jaar Blaasveld" deel 4: Oorlog en rampspoed (2025)',
  short: '900 jaar Blaasveld, deel 4',
  url: `${WILLEBROEK_PDF}900%20jaar%20Blaasveld%20-%20deel%204%20-%20Oorlog%20en%20ramspoed_web_HR.pdf`,
}

export const VAERTLINCK_STRAATNAMEN: Source = {
  label: 'René Pattyn, "Straatnamen in Willebroek", Vaertlinck, 13de jaargang nr. 1',
  short: 'Vaertlinck, Straatnamen in Willebroek',
  url: 'https://vaertlinck.be/Boekje/13_de_jaargang_nr1.pdf',
}

export const DE_DECKER_STRAATNAMEN: Source = {
  label: 'K. De Decker, Geschiedenis van de Willebroekse straatnamen (1989), via willebroek.info',
  short: 'De Decker, Willebroekse straatnamen',
}

export const GRIMBERGHEPLEIN: Source = {
  label: 'Inventaris Onroerend Erfgoed: Edmond de Grimbergheplein',
  short: 'Inventaris Onroerend Erfgoed',
  url: 'https://inventaris.onroerenderfgoed.be/themas/501',
}

export const MOMMAERTSSTRAAT: Source = {
  label: 'Inventaris Onroerend Erfgoed: Louis Mommaertsstraat',
  short: 'Inventaris Onroerend Erfgoed',
  url: 'https://inventaris.onroerenderfgoed.be/themas/16410',
}

export const FERRARIS_MAP: Source = {
  label: 'Ferrariskaart (1771–1778), via de HISTCART-kaartdienst van Digitaal Vlaanderen',
  short: 'Ferrariskaart',
  url: 'https://www.vlaanderen.be/datavindplaats/catalogus/ferrariskaart-kabinetskaart-der-oostenrijkse-nederlanden-en-het-prinsbisdom-luik-1771-1778',
}

export const NATUUR_EN_BOS_BROEK: Source = {
  label: 'Agentschap Natuur en Bos, folder Blaasveldbroek (2023)',
  short: 'Natuur en Bos, Blaasveldbroek',
  url: 'https://www.natuurenbos.be/sites/default/files/2023-06/Folder_Blaasveldbroek.pdf',
}

export const WIKIPEDIA_BLAASVELD: Source = {
  label: 'Wikipedia: Blaasveld',
  short: 'Wikipedia',
  url: 'https://nl.wikipedia.org/wiki/Blaasveld',
}

export const CHIRO_NIEUWSBLAD: Source = {
  label: 'Kristof Lauwers, "Eigen chirobier kroon op groots feestweekend", Het Nieuwsblad (2 september 2010)',
  short: 'Het Nieuwsblad, 2010',
  url: 'https://www.nieuwsblad.be/regio/antwerpen/rivierenland/willebroek/eigen-chirobier-kroon-op-groots-feestweekend/55354257.html',
}

export const BEL_AIR_VRT: Source = {
  label: 'VRT NWS, "Nieuwe invulling voor kasteel Bel-Air, oude pastorij en oude gemeentehuis" (24 september 2024)',
  short: 'VRT NWS, 2024',
  url: 'https://www.vrt.be/vrtnws/nl/2024/09/24/nieuwe-invulling-kasteel-bel-air-en-oude-pastorij-en-oude-gemeen/',
}

/**
 * A heritage object in the Inventaris Onroerend Erfgoed.
 * @param id - The object number.
 * @param name - The name of the object.
 */
export const heritageObject = (id: number, name: string): Source => ({
  label: `Inventaris Onroerend Erfgoed: ${name}`,
  short: 'Inventaris Onroerend Erfgoed',
  url: `https://inventaris.onroerenderfgoed.be/erfgoedobjecten/${id}`,
})

export const WIKIPEDIA_HAZEWINKEL: Source = {
  label: 'Wikipedia: Hazewinkel (roeibaan)',
  short: 'Wikipedia',
  url: 'https://nl.wikipedia.org/wiki/Hazewinkel_(roeibaan)',
}

export const WIKIPEDIA_DE_TAEYE: Source = {
  label: 'Wikipedia: Alfred De Taeye',
  short: 'Wikipedia',
  url: 'https://en.wikipedia.org/wiki/Alfred_De_Taeye',
}

export const WIKIPEDIA_BOUDEWIJN: Source = {
  label: 'Wikipedia: Boudewijn van België',
  short: 'Wikipedia',
  url: 'https://nl.wikipedia.org/wiki/Boudewijn_van_Belgi%C3%AB',
}

export const ISABELLA_VAN_DEN_BOGAERTSTRAAT: Source = {
  label: 'Willebroek wil wat: Meer vrouw op straat, Isabella Van den Bogaertstraat (2022)',
  short: 'Willebroek wil wat, 2022',
  url: 'https://willebroekwilwat.be/news_items/2604',
}

export const ALIDA_PEETERSPLEIN: Source = {
  label: 'Willebroek wil wat: Alida Peetersplein in de bloemetjes (2021)',
  short: 'Willebroek wil wat, 2021',
  url: 'https://willebroekwilwat.be/straatnaam/news_items/964',
}

export const LETTERENHUIS_BOON: Source = {
  label: 'Letterenhuis Antwerpen: Arthur Boon',
  short: 'Letterenhuis',
  url: 'https://collectie.letterenhuis.be/doc/au::2358',
}

export const MUSEUM_DE_CUYPER: Source = {
  label: 'Museum Herman De Cuyper, Blaasveld',
  short: 'Museum Herman De Cuyper',
  url: 'https://whichmuseum.com/museum/museum-herman-de-cuyper-blaasveld-2033',
}

export const STAATSBLAD_POSTCODES_1969: Source = {
  label: 'Belgisch Staatsblad, 5 september 1969, p. 8309: lijst van de postnummers (pp. 8309–8316)',
  short: 'Belgisch Staatsblad, 1969',
  url: 'https://www.ejustice.just.fgov.be/mopdf/1969/09/05_1.pdf#page=49',
}

export const WIKIPEDIA_POSTNUMMERS: Source = {
  label: 'Wikipedia: Postnummers in België',
  short: 'Wikipedia',
  url: 'https://nl.wikipedia.org/wiki/Postnummers_in_Belgi%C3%AB',
}

export const NOODWEER_RTV: Source = {
  label: 'RTV, "Crisiscel brengt schade in Willebroek in kaart: Fonteinstraat hard getroffen" (11 juli 2024)',
  short: 'RTV, 2024',
  url: 'https://www.rtv.be/actualiteit-en-nieuws/crisiscel-brengt-schade-willebroek-kaart-fonteinstraat-hard-getroffen',
}
