// Sources and the facts taken from them are kept in docs/research/place-names.md. Positions come from the gazetteer.
import { placeById } from '@/domains/shared/infrastructure/gazetteer.data'
import type { Source } from '@/domains/shared/domain'
import {
  heritageObject,
  HET_LEVEN_ZOALS_HET_WAS as D3,
  HET_VERHAAL as D1,
  KENT_U_ZE_NOG as D2,
  NATUUR_EN_BOS_BROEK,
  WIKIPEDIA_BLAASVELD,
  WIKIPEDIA_HAZEWINKEL,
} from '@/domains/shared/infrastructure/sources.data'
import type { NameCertainty, NamedPlace, PlaceKind } from '../domain'

const TEN_BERG = heritageObject(1827, 'Kasteel Ten Berg')

interface Extra {
  readonly oldestTrace?: string
  readonly streetIds?: readonly string[]
}

function namedPlace(id: string, placeId: string, kind: PlaceKind, name: string, origin: [NameCertainty, string], story: readonly string[], sources: readonly Source[], extra: Extra = {}): NamedPlace {
  const { position, approximate } = placeById(placeId)
  const [certainty, text] = origin
  return {
    id,
    name,
    kind,
    position,
    approximatePosition: approximate,
    nameOrigin: { certainty, text },
    story,
    oldestTrace: extra.oldestTrace,
    streetIds: extra.streetIds ?? [],
    sources,
  }
}

export const NAMED_PLACES: readonly NamedPlace[] = [
  namedPlace('scheyvaertshof', 'scheyvaertshof', 'estate', 'Scheyvaertshof', [
    'uncertain',
    'Waar de naam Scheyvaert vandaan komt, vertellen de bronnen niet. Op de oude kaarten heet de hoeve gewoon "cense", Frans voor pachthoeve.',
  ], [
    'Midden in het Broek, aan de rand van het Mezenbroek, ligt een eenzame hoeve. Een rechte dreef met zomereiken leidt er naartoe.',
    'De weg staat al op de kaart van Villaret (1745) en op de Ferrariskaart (1770–1778): hij liep van het kasteel van Blaasveld dwars door het broek naar de hoeve. De rechte lijn en de band met het kasteel doen vermoeden dat het een ontginningshoeve van het kasteel was, gebouwd om het natte broek in cultuur te brengen.',
    'Vandaag is in het Scheyvaertshof het onthaalcentrum van het natuurgebied Blaasveldbroek ondergebracht.',
  ], [heritageObject(305028, 'Toegangsdreef Scheyvaertshof'), NATUUR_EN_BOS_BROEK], { oldestTrace: 'Kaart van Villaret, 1745' }),

  namedPlace('kasteeldomein', 'castle', 'estate', 'Kasteeldomein en Park van Lacourt', [
    'probable',
    'Het Park van Lacourt, net als de Putten van Lacourt, draagt vermoedelijk de naam van de familie Lacourt, de laatste eigenaars van het kasteeldomein. Zij lieten het kasteel in 1946 afbreken.',
  ], [
    'Op een motte, een opgeworpen aarden heuvel op een zandduin, stond in de 12de eeuw een houten toren. Daaruit groeide het omgrachte stenen kasteel van de heren en later baronnen van Blaasveld.',
    'Rond het kasteel lagen dreven in een stervorm, die het domein met de wegen in de omtrek verbonden. Veel ervan zijn er nog: de Lindendreef, de Kasteeldreef, de Molendreef en de dreef naar het Scheyvaertshof.',
    'In 1946 werd het kasteel afgebroken; de buitenste gracht bleef bewaard. In de zuidwestelijke hoek van het domein, het Park van Lacourt, staat een 20ste-eeuwse villa op de plek van het oorspronkelijke kasteel. De Sint-Franciscuskapel en de reuzenkastanjelaar herinneren nog aan het oude domein.',
  ], [D1, heritageObject(306197, 'Drevennetwerk Kasteel Blaasveld'), WIKIPEDIA_BLAASVELD], { oldestTrace: 'Afgebeeld als "Castellum Blaesvelt" in 1687', streetIds: ['kasteeldreef'] }),

  namedPlace('kasteel-ten-berg', 'ten-berg', 'estate', 'Kasteel Ten Berg', [
    'probable',
    '"Ten Berg" betekent "bij de berg". In dit vlakke land is een berg meestal een zandrug van een paar meter hoog, zoals de Krekelenberg of de Vossenberg in het Broek. Welke hoogte hier bedoeld is, zeggen de bronnen niet.',
  ], [
    'Ten Berg was oorspronkelijk een hoeve, een achterleen van de heerlijkheid Blaasveld, die later werd uitgebouwd tot een speelhuis: een buitenverblijf voor een rijke familie.',
    'Burgemeester Alexander Wouters de Jauche woonde er, en na hem zijn kleinzoon Albert Lefebvre. Die liet in 1887 op het domein de kapel van Onze-Lieve-Vrouw ten Berg bouwen. De kapel raakte in verval en werd in 1987 hersteld en opnieuw ingewijd.',
    'In 1914 werd het kasteel verwoest. Het werd herbouwd naar een ontwerp van Cyrille Van den Bergh; de gevelsteen draagt het jaartal 1922. Later werd het een restaurant.',
  ], [TEN_BERG, D1, D2], { streetIds: ['ten-bergstraat'] }),

  namedPlace('bel-air', 'bel-air', 'estate', 'Kasteel Bel-Air', [
    'probable',
    '"Bel air" is Frans voor "goede lucht": een gepaste naam voor een buitenverblijf, ver van de drukte van de stad.',
  ], [
    'Advocaat Charles du Trieu liet het kasteel in 1810 bouwen, als jachtverblijf in de winter en buitenhuis in de zomer. Na de Belgische onafhankelijkheid in 1830 ontvluchtte de Hollandsgezinde burgemeester het land.',
    'In het kasteelpark liggen vijf Duitse bunkers uit de Eerste Wereldoorlog, een deel van de verdedigingslinie die in 1916–1917 tussen Bornem en Blaasveld werd gebouwd.',
    'Later werd Bel-Air een cultureel centrum. Sinds 1980 staat er een bronzen borstbeeld van verzetsheld Jan Neutjens, gemaakt door Herman De Cuyper.',
  ], [D1, D2, heritageObject(309043, 'Duitse bunkers in kasteelpark Bel-Air')]),

  namedPlace('molenhof', 'molenhof', 'estate', 'Molenhof', [
    'known',
    'Het hof van de molen: de hoeve van de molenaar. De molen zelf stond op "de Heyde teghen de galghe", de heide bij de galg. Daar stond dus ooit ook de galg van de heerlijkheid.',
  ], [
    'In 1652 kregen Margaretha de Hornes en Agnes Bernardina de Montmorency-Cressy de toelating om op de heide bij de galg een windmolen te bouwen, voor 24 Artoische ponden per jaar. In 1656 begon de bouw van de standaardmolen.',
    'Het Molenhof, met stallen, schuren en een lemen molenaarswoning met een rieten dak, lag op de splitsing van de weg naar Leestheide en de oude heirbaan van Mechelen naar Dendermonde. Het Elleboogstraatje ligt vlak voor de plek waar de molen stond: de molenaar had recht op de wind, dus niemand mocht er te dicht bij bouwen.',
    'De eerste molenaar was Michael van Breedam. Generaties Van Breedams volgden hem op en stookten er graan tot jenever; vandaag is er een whiskystokerij.',
  ], [D1], { oldestTrace: 'Toelating voor de molen, 1652', streetIds: ['molenhof', 'michael-van-breedamstraat'] }),

  namedPlace('blaasveldbroek', 'broek', 'wetland', 'Blaasveldbroek', [
    'known',
    'Een broek is een laaggelegen, moerassig stuk land. De delen van het broek hebben elk hun eigen naam: het Mezenbroek, het Kleine Broek, het Arkenbos, de Tien Honden en de Vossenberg, een oude zandduin. Waar de meeste van die namen vandaan komen, is niet bekend.',
  ], [
    'Duizenden jaren geleden vormde zich in de Rupelvallei een veenmoeras. Bij werken en opgravingen kwamen resten van mammoet, oeros en wolharige neushoorn boven.',
    'Eeuwenlang staken de dorpelingen er turf als brandstof en stalstrooisel. Het broek hoorde bij het kasteeldomein, en de oude dreven lopen er nog altijd doorheen.',
    'Vandaag is het Blaasveldbroek een natuurgebied van zo\'n 160 hectare, met broekbossen, hooilanden, rietvelden en vijvers. De bever is er weer thuis, en af en toe verschijnt een otter op de wildcamera.',
  ], [D1, NATUUR_EN_BOS_BROEK, WIKIPEDIA_BLAASVELD], { streetIds: ['het-broek', 'broekstraat'] }),

  namedPlace('putten-van-lacourt', 'peat-ponds', 'wetland', 'Putten van Lacourt', [
    'probable',
    'Putten zijn de gaten die de turfstekers achterlieten. Lacourt is vermoedelijk de familie die als laatste het kasteeldomein bezat. De Vekeputten, iets verderop, zijn ook oude turfputten; waar hun naam vandaan komt, is niet bekend.',
  ], [
    'De vijvers van het Blaasveldbroek zijn niet vanzelf ontstaan. Ze bleven over van het turfsteken, dat hier op vrij grote schaal gebeurde: wat eens veen was, werd brandstof en stalstrooisel. De trapvormige putten liepen vol water.',
    'Vandaag zijn de Putten van Lacourt een rustig stuk natuur met een vogelkijkhut in de buurt. Met wat geluk zie je er een ijsvogel of een fuut.',
  ], [NATUUR_EN_BOS_BROEK, WIKIPEDIA_BLAASVELD]),

  namedPlace('veertienbunders', 'veertienbunders', 'wetland', 'Veertienbunders', [
    'known',
    'Een bunder is een oude oppervlaktemaat, die per streek verschilde maar meestal iets meer dan een hectare was. De Veertienbunders waren een stuk grond van veertien bunder groot.',
  ], [
    'De Veertienbunders liggen aan de zuidwestrand van het Broek. Volgens de legende vond Michaël van Breedam hier rond 1650 bij het turfsteken een Mariabeeldje.',
    'In de strenge winter van 1760 bevroor één vijver niet. Er kwam een kapel, Onze-Lieve-Vrouw van de Veertienbunders, en eeuwenlang trokken bedevaarders ernaartoe. De verklaring is wellicht nuchterder: een ondergrondse bron, gevoed vanuit de hoger gelegen Kebbingen.',
  ], [D1], { streetIds: ['veertienbunderslaan'] }),

  namedPlace('hazewinkel', 'hazewinkel', 'wetland', 'Hazewinkel', [
    'uncertain',
    'Hazewinkel is een oude plaatsnaam: de roeibaan kreeg de naam van het kadastrale perceel waar het zand gewonnen werd. Wat de naam betekent, is niet zeker. Een "winkel" is in oude plaatsnamen vaak een hoek of uithoek van een gebied, en "haze" kan op hazen wijzen, maar een bron die dat voor deze plek bevestigt, is er niet.',
  ], [
    'Op de grens van Blaasveld en Heindonk ligt de watersportbaan Hazewinkel, een lange, rechte plas met een roeibaan van 2000 meter.',
    'De Belgische staat onteigende de gronden in 1969. Er werd zand gewonnen, en het gat werd een roeibaan van olympisch formaat met acht banen, die op 29 mei 1975 openging. Het hele domein is zo\'n 300 hectare groot.',
    'Hazewinkel ontving de wereldkampioenschappen roeien van 1980 en 1985. Aan de zuidkant grenst de plas aan het Blaasveldbroek, waar bevers en otters leven.',
  ], [WIKIPEDIA_HAZEWINKEL]),

  namedPlace('kebbingen', 'kebbinglei', 'upland', 'De Kebbingen', [
    'uncertain',
    'Wat "Kebbingen" betekent, is niet bekend. De naam is wel oud: op de 19de-eeuwse Popp-kaart heet de kerkweg langs de Zwarte Beek al het "Kebbing Straatje".',
  ], [
    'De Kebbingen zijn een hoger gelegen stuk land. Bij opgravingen aan de Kebbinglei vonden archeologen een boerderij uit de IJzertijd (800–57 v.Chr.): een spieker om de oogst te bewaren, een maalsteen, spinklosjes en elf crematiegraven.',
    'Water dat in de hoge Kebbingen de grond in zakt, komt in het broek weer boven. Die bron zou verklaren waarom een vijver van de Veertienbunders in 1760 niet bevroor.',
    'Sinds 2010 speelt FC Blaasveld op het sportcomplex De Kebbingen aan de Broekstraat.',
  ], [D1, heritageObject(305020, 'Kerkweg naar Blaasveld'), D3], { streetIds: ['kebbinglei'] }),

  namedPlace('krekelenberg', 'krekelenberg', 'upland', 'Krekelenberg', [
    'uncertain',
    'De "berg" is een zandduin van een paar meter hoog, opgewaaid lang voor er mensen woonden. Waar de krekels vandaan komen, weet niemand zeker.',
  ], [
    'Toen het land rond de Rupel vanaf de 5de eeuw droger werd, trokken mensen naar de hogere zandruggen. Vanaf de 8ste eeuw lag er op de Krekelenberg een kleine woonkern, een van de oudste van het dorp.',
  ], [D1], { streetIds: ['krekelenberg'] }),

  namedPlace('heihoek', 'heihoek-chapel', 'upland', 'Heihoek', [
    'probable',
    'De hoek van de heide. Ten zuiden van het kasteel lag eeuwenlang een open heide, de Grote Heide, waar de dreven van het kasteeldomein naartoe liepen.',
  ], [
    'Een rechte weg loopt van de Kasteeldreef naar het zuiden, over de Mechelsesteenweg heen tot aan de kapel. Op de kaarten van Villaret en Ferraris is het een monumentale dreef naar de Grote Heide. Burgemeester Albert Lefebvre liet er later een gekasseide weg aanleggen.',
    'In 1901 liet Petrus Johannes Bernaerts aan de Heihoek de kapel van Onze-Lieve-Vrouw van Gedurige Bijstand bouwen, volgens het verhaal na een reeks sterfgevallen in de familie. Binnen hangt een ongewone kruisweg van ingelijste prenten. De kapel is sinds 1998 beschermd.',
  ], [heritageObject(305120, 'Ontginningsweg Heihoek'), D1], { oldestTrace: 'Kaart van Villaret, 1745' }),

  namedPlace('kleine-heide', 'kleine-heide', 'upland', 'Kleine Heide', [
    'known',
    'De kleine heide, naast de Grote Heide ten zuiden van het kasteel: woeste grond waar vroeger alleen heide groeide.',
  ], [
    'De Kleine Heide is een gehucht van hoeven ten zuidoosten van het kasteeldomein. Een rechte doorsteekweg verbond de hoeven met het kasteel; op de Popp-kaart heet hij "Rommekens".',
    'Op de Vijverhoeve aan de Kleine Heide, die zijn familie al eeuwen pachtte, werd in 1861 Louis Van Baelen geboren. Hij was van 1901 tot 1932 gemeentesecretaris, en had een grote belangstelling voor de geschiedenis van het dorp. Hij stierf er in 1948.',
  ], [heritageObject(305072, 'Doorsteekweg naar Kleine Heide'), D2]),

  namedPlace('dries', 'village-green', 'upland', 'De dries', [
    'known',
    'Een dries is een open grasveld in het dorp, dat vroeger aan de hele gemeenschap toebehoorde.',
  ], [
    'Langs de weg van Mechelen via Heffen naar Dendermonde groeide een driehoekig plein uit tot het hart van het dorp. Een pelgrimshuis en de eerste woningen vormden het begin van Blaasveld; later kwam er het eerste bedehuis, de voorloper van de Sint-Amanduskerk.',
    'De driehoekige vorm van de dries is vandaag nog altijd herkenbaar.',
  ], [D1]),
]
