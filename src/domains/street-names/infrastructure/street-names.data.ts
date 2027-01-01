// Sources and the facts taken from them are kept in docs/research. Street ids match the street map of the quiz.
import type { Source } from '@/domains/shared/domain'
import {
  ALIDA_PEETERSPLEIN,
  DE_DECKER_STRAATNAMEN,
  GRIMBERGHEPLEIN,
  heritageObject,
  HET_LEVEN_ZOALS_HET_WAS as D3,
  HET_VERHAAL as D1,
  ISABELLA_VAN_DEN_BOGAERTSTRAAT,
  KENT_U_ZE_NOG as D2,
  LETTERENHUIS_BOON,
  MOMMAERTSSTRAAT,
  MUSEUM_DE_CUYPER,
  OORLOG_EN_RAMPSPOED as D4,
  VAERTLINCK_STRAATNAMEN,
  WIKIPEDIA_BOUDEWIJN,
  WIKIPEDIA_DE_TAEYE,
} from '@/domains/shared/infrastructure/sources.data'
import type { StreetName, StreetNameOrigin } from '../domain'

const TEN_BERG = heritageObject(1827, 'Kasteel Ten Berg')

interface Extra {
  readonly personIds?: readonly string[]
  readonly formerName?: string
}

const street = (streetId: string, name: string, origin: StreetNameOrigin, explanation: readonly string[], sources: readonly Source[], extra: Extra = {}): StreetName => ({
  streetId,
  name,
  origin,
  explanation,
  personIds: extra.personIds ?? [],
  formerName: extra.formerName,
  sources,
})

export const STREET_NAMES: readonly StreetName[] = [
  street('alfred-de-taeyestraat', 'Alfred De Taeyestraat', 'person', [
    'Genoemd naar Alfred De Taeye (1905–1958), de minister van de wet van 1948 die gewone gezinnen met premies en goedkope leningen aan een eigen huis hielp.',
  ], [WIKIPEDIA_DE_TAEYE], { personIds: ['alfred-de-taeye'] }),
  street('alida-peetersplein', 'Alida Peetersplein', 'person', [
    'Genoemd naar Alida Peeters (1843–1923), de vrouw van Louis De Naeyer en na zijn dood een van de leiders van zijn firma. Het plein op de vroegere fabriekssite De Naeyer was de eerste straat in Willebroek met de naam van een vrouw.',
  ], [VAERTLINCK_STRAATNAMEN, ALIDA_PEETERSPLEIN], { personIds: ['alida-peeters'] }),
  street('blasiusstraat', 'Blasiusstraat', 'person', [
    'Vermoedelijk genoemd naar Sint-Blasius, wiens kapel in de middeleeuwen op de grens met Mechelen stond. Volgens een van de verklaringen dankt Blaasveld zijn naam aan hem. De bronnen zeggen niet met zoveel woorden dat de straat naar hem genoemd is.',
  ], [D1], { personIds: ['blasius'] }),
  street('brigandstraat', 'Brigandstraat', 'history', [
    '"Brigands" was de scheldnaam die de Franse bezetter gaf aan de opstandelingen van de Boerenkrijg (1798–1799). Zelf noemden ze zich patriotten.',
    'In november 1798 verschansten de brigands zich in Blaasveld, onder leiding van Emmanuel Rollier. De straat ligt in de verkaveling Van den Bogaert, genoemd naar de familie van zijn vrouw Isabella Van den Bogaert.',
  ], [VAERTLINCK_STRAATNAMEN, D4]),
  street('broekstraat', 'Broekstraat', 'landscape', [
    'De straat loopt naar het Broek, het moerassige veengebied aan de rand van het dorp. Eeuwenlang staken de dorpelingen er turf; de trapvormige putten die daarbij ontstonden, zijn de vijvers van het huidige natuurgebied.',
  ], [D1]),
  street('edmond-de-grimbergheplein', 'Edmond de Grimbergheplein', 'person', [
    'Genoemd naar J.A.E.A. Helman de Grimberghe, die banden had met Louis De Naeyer. Het plein is het hart van een arbeiderswijk die De Naeyer rond 1888 liet aanleggen: een grasplein met kastanjes op de hoeken, omringd door rijen gelijke arbeidershuizen.',
  ], [GRIMBERGHEPLEIN], { personIds: ['edmond-de-grimberghe'] }),
  street('emmanuel-rollierstraat', 'Emmanuel Rollierstraat', 'person', [
    'Genoemd naar Emmanuel Benedikt Rollier (1769–1851), die in 1798 de opstandelingen van Willebroek en Blaasveld leidde in de Boerenkrijg. Het schepencollege gaf de straat tussen de Mechelsesteenweg en de Molenstraat zijn naam in 1954.',
  ], [D4, DE_DECKER_STRAATNAMEN], { personIds: ['emmanuel-rollier'] }),
  street('gieterijstraat', 'Gieterijstraat', 'industry', [
    'Op de vroegere fabriekssite De Naeyer stond hier de gieterij. De straatnaam herinnert aan wat er vroeger gebeurde.',
  ], [VAERTLINCK_STRAATNAMEN]),
  street('herman-de-cuyperstraat', 'Herman De Cuyperstraat', 'person', [
    'Genoemd naar Herman De Cuyper (1904–1992), de beeldhouwer uit Blaasveld. Zijn werk staat overal in het dorp, van het oorlogsmonument bij de kerk tot het borstbeeld van Jan Neutjens.',
  ], [D2, D4], { personIds: ['herman-de-cuyper'] }),
  street('het-broek', 'Het Broek', 'landscape', [
    'Het Blaasveldbroek is het veenmoeras dat zich duizenden jaren geleden vormde in de Rupelvallei. Er zijn resten van mammoet en wolharige neushoorn gevonden. Vandaag is het een natuurgebied vol vijvers, overblijfsels van eeuwen turfsteken.',
  ], [D1]),
  street('isabella-van-den-bogaertstraat', 'Isabella Van den Bogaertstraat', 'person', [
    'Genoemd naar Isabella Van den Bogaert (1749–1828), die aan de Mechelsesteenweg in Blaasveld woonde en in 1796 trouwde met Emmanuel Rollier, de latere leider van de Boerenkrijg.',
    'De straat kreeg haar naam in 2020, als tweede straat in Willebroek die naar een vrouw genoemd werd.',
  ], [ISABELLA_VAN_DEN_BOGAERTSTRAAT, VAERTLINCK_STRAATNAMEN], { personIds: ['isabella-van-den-bogaert'] }),
  street('jan-neutjensstraat', 'Jan Neutjensstraat', 'person', [
    'Genoemd naar Jan Neutjens (1907–1943), de verzetsstrijder uit Blaasveld die in 1943 gefusilleerd werd. Het schepencollege gaf de vroegere Groene Hoek zijn naam op 15 januari 1948.',
  ], [D2], { personIds: ['jan-neutjens'], formerName: 'Groene Hoek' }),
  street('jan-willemstraat', 'Jan Willemstraat', 'person', [
    'Vermoedelijk genoemd naar Jan Willem (1898–1974), de priester die godsdienstles gaf in Boom, Mechelen en Willebroek en jarenlang in Blaasveld woonde. In het dorp heette hij het "professerke".',
    'De bronnen zeggen niet met zoveel woorden dat de straat naar hem genoemd is.',
  ], [D2], { personIds: ['jan-willem'] }),
  street('kanunnik-arthur-boonstraat', 'Kanunnik Arthur Boonstraat', 'person', [
    'Genoemd naar Arthur Boon (1883–1938), de kosterszoon uit Blaasveld die priester, professor in Leuven en voorzitter van het Davidsfonds werd, en mee de Vlaamse radio oprichtte.',
  ], [D2, LETTERENHUIS_BOON], { personIds: ['arthur-boon'] }),
  street('kasteeldreef', 'Kasteeldreef', 'history', [
    'Rond het kasteel van de heren van Blaasveld lagen dreven in een stervorm, die het kasteel met de wegen in de omtrek verbonden. Het kasteel werd in 1946 volledig afgebroken; de buitenste gracht bleef grotendeels bewaard.',
  ], [D1]),
  street('kebbinglei', 'Kebbinglei', 'landscape', [
    'De Kebbingen zijn een hoger gelegen gebied, waar archeologen sporen van bewoning uit de IJzertijd vonden: een spieker, een maalsteen, spinklosjes en elf crematiegraven.',
    'Een ondergrondse bron, gevoed vanuit de Kebbingen, zou verklaren waarom de vijver van de Veertienbunders in 1760 niet bevroor.',
  ], [D1]),
  street('koning-boudewijnlaan', 'Koning Boudewijnlaan', 'person', [
    'Genoemd naar Koning Boudewijn (1930–1993), koning der Belgen van 1951 tot 1993. De laan vormt de zuidrand van Groot Blaasveld.',
  ], [WIKIPEDIA_BOUDEWIJN], { personIds: ['koning-boudewijn'] }),
  street('krekelenberg', 'Krekelenberg', 'landscape', [
    'Vanaf de 8ste eeuw was er al een kleine woonkern op de Krekelenberg. Waar de naam vandaan komt, zeggen de bronnen niet.',
  ], [D1]),
  street('louis-mommaertsstraat', 'Louis Mommaertsstraat', 'person', [
    'Genoemd naar Louis Mommaerts (1858–1887), een vertrouweling van Louis De Naeyer die in diens huis stierf. De straat hoort bij de arbeiderswijk rond het Edmond de Grimbergheplein.',
  ], [DE_DECKER_STRAATNAMEN, MOMMAERTSSTRAAT], { personIds: ['louis-mommaerts'] }),
  street('mechelsesteenweg', 'Mechelsesteenweg', 'history', [
    'De oude weg naar Mechelen, en de ruggengraat van het dorp. Volgens "900 jaar Blaasveld" volgt hij een heirbaan die mogelijk teruggaat tot de Romeinse tijd. Een opgraving die dat bevestigt, is niet bekend. In 1328 mocht ridder Roelof Pipenpoy een weg door de heide naar zijn kasteel aanleggen, de Mechelsebaan. Langs de steenweg liggen kasteel Ten Berg en het woonhuis van Herman De Cuyper; vroeger stonden er ook brouwerij Van Roey en de rijkswachtkazerne.',
  ], [D1, D3, MUSEUM_DE_CUYPER]),
  street('michael-van-breedamstraat', 'Michael Van Breedamstraat', 'person', [
    'Vermoedelijk genoemd naar de Michaël van Breedam die volgens de legende rond 1650 bij het turfsteken een Mariabeeldje vond in het Broek, of naar de eerste molenaar van Blaasveld. Die droeg dezelfde naam, en was wellicht dezelfde man. De bronnen verklaren de straatnaam niet.',
  ], [D1], { personIds: ['michael-van-breedam'] }),
  street('molenhof', 'Molenhof', 'history', [
    'In 1656 verrees een windmolen op de heide bij de galg. Het Molenhof, de hoeve van de molenaar met stallen en schuren, lag op de splitsing van de weg naar Leestheide en de oude heirbaan van Mechelen naar Dendermonde. Generaties lang waren de Van Breedams er molenaar, en graan van het domein werd er tot jenever gestookt.',
    'In de gerestaureerde toegangspoort zit nog het zegel van de graaf van Coupigny, de heer van Blaasveld.',
  ], [D1]),
  street('otto-intzeplein', 'Otto Intzeplein', 'person', [
    'Genoemd naar de Duitse ingenieur Otto Intze (1843–1904), de uitvinder van de verhoogde watertank. Het plein ligt vlak bij de beschermde watertoren van de vroegere fabriek De Naeyer.',
  ], [VAERTLINCK_STRAATNAMEN], { personIds: ['otto-intze'] }),
  street('smederijstraat', 'Smederijstraat', 'industry', [
    'Op de vroegere fabriekssite De Naeyer stond hier de smederij. Net als de Gieterijstraat herinnert de naam aan het werk dat er gebeurde.',
  ], [VAERTLINCK_STRAATNAMEN]),
  street('spaarzaamheidsstraat', 'Spaarzaamheidsstraat', 'history', [
    'Een van de straten die Louis De Naeyer eind 19de eeuw voor de arbeiders van zijn papierfabriek liet aanleggen, met rijen gelijke arbeidershuizen. In dezelfde wijk liggen de Vooruitgangsstraat en de Welvaartstraat.',
  ], [GRIMBERGHEPLEIN, DE_DECKER_STRAATNAMEN]),
  street('ten-bergstraat', 'Ten Bergstraat', 'history', [
    'Genoemd naar kasteel Ten Berg, waar burgemeester Alexander Wouters de Jauche woonde, en na hem de burgemeesters Lefebvre. Het kasteel brandde af in 1914, werd in 1921 of 1922 herbouwd in Vlaamse neorenaissancestijl en was later een restaurant en dancing.',
  ], [D1, D2, TEN_BERG]),
  street('thomas-vincottestraat', 'Thomas Vinçottestraat', 'person', [
    'Genoemd naar beeldhouwer Thomas Vinçotte (1850–1925), die het monument van Louis De Naeyer aan de ingang van de fabriekssite maakte.',
  ], [VAERTLINCK_STRAATNAMEN], { personIds: ['thomas-vincotte'] }),
  street('veertienbunderslaan', 'Veertienbunderslaan', 'landscape', [
    'De Veertienbunders liggen aan de rand van het Broek. Een bunder is een oude oppervlaktemaat. Hier zou in 1760 de enige vijver gelegen hebben die niet bevroor, op de plek waar Michaël van Breedam een Mariabeeldje had gevonden. Er kwam een kapel, die uitgroeide tot een bedevaartsoord.',
  ], [D1]),
  street('victor-dumonlaan', 'Victor Dumonlaan', 'person', [
    'Genoemd naar aannemer Victor Dumon (gestorven in 1923), wiens firma mee de vaart van Willebroek verbreedde. De laan langs de vaart was vroeger een deel van de Heindonksesteenweg.',
  ], [DE_DECKER_STRAATNAMEN], { personIds: ['victor-dumon'] }),
  street('wouters-lefebvreplein', 'Wouters-Lefebvreplein', 'person', [
    'Genoemd naar de familie die Blaasveld meer dan een eeuw bestuurde: Alexander Wouters de Jauche (burgemeester vanaf 1830) en na hem zijn kleinzoon Albert Lefebvre en diens broers Ludovic Lefebvre en Anatole Lefebvre, tot 1958.',
  ], [D2, DE_DECKER_STRAATNAMEN], { personIds: ['alexander-wouters-de-jauche', 'albert-lefebvre', 'ludovic-lefebvre', 'anatole-lefebvre'], formerName: 'Guido Gezellestraat' }),
  street('zwarte-beekstraat', 'Zwarte Beekstraat', 'landscape', [
    'De Zwarte Beek vormt de grens van Blaasveld met Willebroek. Aan de beek, tegenover kasteel Bel-Air, stond in 1808 de eerste school van het dorp.',
  ], [D2]),
]
