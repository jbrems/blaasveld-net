// Sources and the facts taken from them are kept in docs/research/place-names.md. Positions come from the gazetteer.
import { placeById } from '@/domains/shared/infrastructure/gazetteer.data'
import type { Source } from '@/domains/shared/domain'
import {
  heritageObject,
  BEL_AIR_VRT,
  HET_LEVEN_ZOALS_HET_WAS as D3,
  HET_VERHAAL as D1,
  KENT_U_ZE_NOG as D2,
  MUSEUM_DE_CUYPER,
  NATUUR_EN_BOS_BROEK,
  OORLOG_EN_RAMPSPOED as D4,
  WIKIPEDIA_BLAASVELD,
  WIKIPEDIA_HAZEWINKEL,
} from '@/domains/shared/infrastructure/sources.data'
import type { NameCertainty, NamedPlace, PlaceKind } from '../domain'

const RESTORATION_2025: Source = {
  label: 'Radio Reflex, "Restauratie van Broekventje en Heilig Hartbeeld in Blaasveld gestart" (13 augustus 2025)',
  short: 'Radio Reflex, 2025',
  url: 'https://www.radioreflex.be/2025/08/13/restauratie-van-broekventje-en-heilig-hartbeeld-in-blaasveld-gestart/',
}

const STATUE_BROEKVENTJE: Source = {
  label: 'Standbeelden.be, "Broekventje"',
  short: 'Standbeelden.be',
  url: 'https://standbeelden.be/standbeeld/664',
}

const SINT_JORIS: Source = {
  label: 'Blaasveld.be, "Sint-Jorisschool"',
  short: 'Blaasveld.be',
  url: 'https://www.blaasveld.be/sint-jorisschool/',
}

const WIKIPEDIA_FC_BLAASVELD: Source = {
  label: 'Wikipedia, "FC Blaasveld"',
  short: 'Wikipedia',
  url: 'https://nl.wikipedia.org/wiki/FC_Blaasveld',
}

const RFC_BLAASVELD: Source = {
  label: 'RFC Blaasveld, de website van de club',
  short: 'RFC Blaasveld',
  url: 'https://www.rfcblaasveld.be/',
}

const WIKIPEDIA_VREDESBRUG: Source = {
  label: 'Wikipedia, "Vredesbrug (Willebroek)"',
  short: 'Wikipedia',
  url: 'https://nl.wikipedia.org/wiki/Vredesbrug_(Willebroek)',
}

const WIKIPEDIA_STATION: Source = {
  label: 'Wikipedia, "Station Blaasveld"',
  short: 'Wikipedia',
  url: 'https://nl.wikipedia.org/wiki/Station_Blaasveld',
}

const OVNL_TISSELT: Source = {
  label: 'OV in Nederland Wiki, "Tisselt-Blaasveld"',
  short: 'OV in Nederland Wiki',
  url: 'https://wiki.ovinnederland.nl/wiki/Tisselt-Blaasveld',
}

const WIKIPEDIA_BRUG_SONG: Source = {
  label: 'Wikipedia, "De Brug van Willebroek"',
  short: 'Wikipedia (lied)',
  url: 'https://en.wikipedia.org/wiki/De_Brug_van_Willebroek',
}

const TEN_BERG = heritageObject(1827, 'Kasteel Ten Berg')

const KAPELLETJES_2024: Source = {
  label: 'Gemeente Willebroek, brochure Open Monumentendag 2024, "De kapelletjes"',
  short: 'Open Monumentendag 2024',
  url: 'https://www.willebroek.be/sites/default/files/public/Brochure%20omd%202024.pdf',
}

const chapelRecord = (id: number, name: string): Source => ({
  label: `Kapelletjes in Vlaanderen (KU Leuven), "${name}"`,
  short: 'Kapelletjes in Vlaanderen',
  url: `https://kapelletjes.be/item/${id}`,
})

interface Extra {
  readonly oldestTrace?: string
  readonly streetIds?: readonly string[]
}

function namedPlace(id: string, placeId: string, kind: PlaceKind, name: string, origin: [NameCertainty, string] | undefined, story: readonly string[], sources: readonly Source[], extra: Extra = {}): NamedPlace {
  const { position, approximate } = placeById(placeId)
  return {
    id,
    name,
    kind,
    position,
    approximatePosition: approximate,
    nameOrigin: origin && { certainty: origin[0], text: origin[1] },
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
    'Op een motte, een opgeworpen aarden heuvel op een zandduin, stond in de 12de eeuw vermoedelijk een houten toren. Daaruit groeide het omgrachte stenen kasteel van de heren en later baronnen van Blaasveld.',
    'Rond het kasteel lagen dreven in een stervorm, die het domein met de wegen in de omtrek verbonden. Veel ervan zijn er nog: de Lindendreef, de Kasteeldreef, de Molendreef en de dreef naar het Scheyvaertshof.',
    'In het begin van de 20ste eeuw werd een groot deel van het bouwvallige kasteel afgebroken, samen met de slotkapel, en kwam er een kleiner kasteel. In 1946 verdween ook de rest; de buitenste gracht bleef grotendeels bewaard. In de zuidwestelijke hoek van het domein, het Park van Lacourt, staat een 20ste-eeuwse villa op de plek van het oorspronkelijke kasteel. De Sint-Franciscuskapel en de reuzenkastanjelaar herinneren nog aan het oude domein.',
  ], [D1, heritageObject(306197, 'Drevennetwerk Kasteel Blaasveld'), WIKIPEDIA_BLAASVELD], { oldestTrace: 'Afgebeeld als "Castellum Blaesvelt" in 1687', streetIds: ['kasteeldreef'] }),

  namedPlace('kasteel-ten-berg', 'ten-berg', 'estate', 'Kasteel Ten Berg', [
    'probable',
    '"Ten Berg" betekent "bij de berg". In dit vlakke land kan een berg ook een lage zandduin zijn, zoals de Vossenberg in het Broek. Welke hoogte hier bedoeld is, zeggen de bronnen niet.',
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
    'In de strenge winter van 1760 zou één vijver niet bevroren zijn. Er kwam een kapel, die uitgroeide tot een bedevaartsoord. De verklaring is wellicht nuchterder: een ondergrondse bron, gevoed vanuit de hoger gelegen Kebbingen.',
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
    'De Kebbingen zijn een hoger gelegen stuk land. Bij opgravingen aan de Kebbinglei vonden archeologen sporen van bewoning uit de IJzertijd (800–57 v.Chr.): een spieker om de oogst te bewaren, een maalsteen, spinklosjes en elf crematiegraven.',
    'Water dat in de hoge Kebbingen de grond in zakt, komt in het broek weer boven. Die bron zou verklaren waarom een vijver van de Veertienbunders in 1760 niet bevroor.',
    'Sinds 2010 speelt FC Blaasveld op het sportcomplex De Kebbingen aan de Broekstraat.',
  ], [D1, heritageObject(305020, 'Kerkweg naar Blaasveld'), D3], { streetIds: ['kebbinglei'] }),

  namedPlace('krekelenberg', 'krekelenberg', 'upland', 'Krekelenberg', [
    'uncertain',
    'Waar de naam vandaan komt, zeggen de bronnen niet.',
  ], [
    'Vanaf de 5de eeuw trok de zee zich verder terug en verzandde het landschap. In de eeuwen daarna groeiden de woonkernen in de streek. Vanaf de 8ste eeuw was er al een kleine woonkern op de Krekelenberg.',
  ], [D1], { streetIds: ['krekelenberg'] }),

  namedPlace('heihoek', 'heihoek', 'upland', 'Heihoek', [
    'probable',
    'De hoek van de heide. Ten zuiden van het kasteel lag eeuwenlang een open heide, de Grote Heide, waar de dreven van het kasteeldomein naartoe liepen.',
  ], [
    'Een rechte weg loopt van de Kasteeldreef naar het zuiden, over de Mechelsesteenweg heen tot aan de kapel. Op de kaarten van Villaret en Ferraris is het een monumentale dreef naar de Grote Heide. Burgemeester Albert Lefebvre liet er later een gekasseide weg aanleggen.',
    'Aan het einde van die weg staat sinds het begin van de 20ste eeuw de kapel van Onze-Lieve-Vrouw van Gedurige Bijstand, in de volksmond het kapelleke van de Heihoek.',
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
  namedPlace('sint-amanduskerk', 'church', 'building', 'Sint-Amanduskerk', [
    'known',
    'De kerk is toegewijd aan Sint-Amandus, een missionaris uit de 7de eeuw die in België en het noorden van Frankrijk de eerste kerken stichtte en een tijd bisschop van Maastricht was.',
  ], [
    'De parochie ontstond vermoedelijk op het einde van de 12de eeuw, als een afhankelijkheid van Heffen. In 1323 stichtte ridder Roelof Pipenpoy er een eerste kerkje. Tot 1618 was de pastoor van Willebroek ook voor Blaasveld verantwoordelijk; daarna kreeg de parochie een eigen pastoor.',
    'Op het einde van de 16de eeuw vernielden overstromingen, plunderingen en godsdiensttroebelen het kerkje. Kasteelheer Cosmas de Prant en zijn vrouw Margaretha de Hornes lieten de kerk heropbouwen, grotendeels betaald met een belasting op bier. De bronnen noemen zowel 1618 als 1631 als jaar van de heropbouw. Hun graven liggen bij het hoogkoor.',
    'In de 19de eeuw werd de kerk te klein. Provinciaal architect Joseph Schadde vergrootte ze in neogotische stijl, met behoud van het oude koor; in 1865 was ze klaar. In 1914 werd ze bij de gevechten rond het fort van Breendonk grotendeels vernield. Edward Careels tekende in 1921 de plannen voor het herstel, en in 1922 werd de kerk opnieuw ingewijd.',
    'Binnen staan een doopvont uit 1543 en een barok hoofdaltaar, en de kerk bewaart een relikwie van Sint-Blasius. Op het kerkhof rond de kerk liggen oorlogsgraven, verzetsstrijder Jan Neutjens en beeldhouwer Herman De Cuyper.',
  ], [heritageObject(1830, 'Parochiekerk Sint-Amandus met kerkhof'), D1, D4], { oldestTrace: 'Gesticht in 1323' }),

  namedPlace('gemeentehuis', 'town-hall', 'building', 'Oud gemeentehuis', undefined, [
    'Het eerste gemeentehuis, een gebouw met een witte voorgevel, kwam er in 1835 onder burgemeester Wouters de Jauche. Het had een vergaderzaal en kantoren voor de secretaris en de burgemeester. De lantaarn ervoor was in 1907 een van de twee petroleumlantaarns van het dorp.',
    'In 1913 kocht burgemeester Ludovic Lefebvre een nieuw gemeentehuis, maar de Eerste Wereldoorlog legde beide gebouwen in puin. Het nieuwe gemeentehuis werd naast de pastorij gebouwd, tegenover de kerk, en in 1921 of 1922 in gebruik genomen: een dubbelhuis in neoclassicistische stijl, met hoge pilasters, een arduinen trap naar de dubbele voordeur en boven de raadzaal over de hele breedte van het gebouw.',
    'In 1955 kwam er een bronzen gedenkplaat aan de gevel, voor 125 jaar burgemeesterschap van de families Wouters de Jauche en Lefebvre. Na de fusie met Willebroek in 1977 werd het een postkantoor en later een woonhuis voor mensen met een beperking. In 2024 werden het oude gemeentehuis en de pastorij verkocht, om er woningen van te maken.',
  ], [heritageObject(1823, 'Gemeentehuis van Blaasveld'), D1, D2, BEL_AIR_VRT]),

  namedPlace('pastorij', 'parsonage', 'building', 'Pastorij', undefined, [
    'Tijdens de Franse tijd werd de pastorij in beslag genomen als "zwart goed", maar ze werd nooit verkocht. In 1803, onder Napoleon, kwam ze ter beschikking van de gemeente, om opnieuw als woning van de pastoor te dienen.',
    'De 19de-eeuwse pastorij werd in 1914, bij het begin van de Eerste Wereldoorlog, volledig vernield. In 1922 kwam er een nieuwe: een neoclassicistisch getint huis met vijf traveeën, een schilddak en in het midden een driehoekig fronton met een ovaal venster.',
    'Na de dood van Georges Suykens, de laatste pastoor van Blaasveld, kwam de pastorij in 2013 leeg te staan. In 2024 werd ze samen met het oude gemeentehuis verkocht, om er woningen van te maken.',
  ], [heritageObject(1824, 'Pastorie van de Sint-Amandusparochie'), D1, D4, BEL_AIR_VRT]),

  namedPlace('heilig-hartbeeld', 'war-memorial', 'monument', 'Heilig Hartbeeld', undefined, [
    'Op 24 augustus 1929 werd bij de kerk het oorlogsmonument voor de gesneuvelden van 1914–1918 onthuld, betaald met een openbare inschrijving. Het is een Heilig Hartbeeld in zandsteen, gemaakt door de Blaasveldse beeldhouwer Herman De Cuyper, toen 24 jaar oud.',
    'Op de sokkel zit een rouwende figuur naast een gesneuvelde soldaat, met het opschrift "Hulde van Blaesvelt aan het H. Hart en aan zijn helden 14-18".',
    'In de zomer van 2025 begon de restauratie van het beeld, samen met die van het Broekventje.',
  ], [heritageObject(216049, 'Oorlogsmonument Blaasveld'), D4, RESTORATION_2025]),

  namedPlace('broekventje', 'broekventje', 'monument', 'Broekventje', undefined, [
    'Voor de Historische Dagen van Blaasveld bakte bakker Freddie Moeremans op 11 september 1976 het eerste Broekventje, een kruidige koek in de vorm van een mannetje. Het werd een streekspecialiteit van het Vaartland.',
    'Op 23 mei 1998 kreeg de koek een standbeeld op het Wouters-Lefebvreplein, achter de kerk. Vincent Leboda hakte het in Franse natuursteen, en de familie Moeremans schonk het aan de gemeente.',
    'In de zomer van 2025 begon de restauratie van het beeld, samen met die van het Heilig Hartbeeld bij de kerk.',
  ], [STATUE_BROEKVENTJE, D2, RESTORATION_2025]),

  namedPlace('sint-jorisschool', 'sint-joris', 'building', 'Sint-Jorisschool', undefined, [
    'De eerste school van Blaasveld stond in 1808 aan de Zwarte Beek, tegenover Bel-Air. In 1846 kregen 77 jongens en 49 meisjes les in de lagere school. Koster Jan Baptist Boon was meer dan dertig jaar onderwijzer in het dorp, en later schoolhoofd.',
    'Burgemeester Albert Lefebvre liet in 1890 een nieuwe school met een onderwijzerswoning bouwen, en in 1897 een aparte meisjesschool. In 1906 telde het dorp een gemeentelijke jongensschool met twee onderwijzers en 131 leerlingen, en een meisjesschool met twee onderwijzeressen en 124 leerlingen.',
    'In 1962 opende in de Schoolstraat, de huidige Hinxelaar, een nieuwe jongensschool. De lagere school van het dorp is vandaag de Sint-Jorisschool, aan de Mechelsesteenweg.',
  ], [D1, D2, D3, SINT_JORIS]),

  namedPlace('fc-blaasveld', 'football', 'sport', 'FC Blaasveld', undefined, [
    'Op 5 maart 1950 huldigde pastoor De Roeck het eerste voetbalveld van Blaasveld in. In 1954 kwam er een eerste ploeg, FC Blauw Wit, genoemd naar de wasserij van stichter Rik Janssens. Ze werd meteen kampioen, maar hield na enkele jaren op te bestaan.',
    'Op 2 juni 1968 werd FC Blaasveld opgericht, met stamnummer 7325 bij de voetbalbond, in het blauw en wit. Het clublokaal was café De Ster in de Dorpsstraat, en er werd gevoetbald op het oude voetbalplein naast de tuin van de pastorij. De eerste officiële competitiewedstrijd, op 14 september 1969, won de club met 4–0 van Walem, en in de eerste twee seizoenen werd ze telkens kampioen.',
    'Sinds 2010 speelt de club op het nieuwe sportcomplex De Kebbingen aan de Broekstraat, ten noordoosten van de kerk. "Voetbal onder de kerktoren", zegt de club zelf. In 2026 kondigde de club een nieuw kunstgrasveld aan.',
  ], [D3, WIKIPEDIA_FC_BLAASVELD, RFC_BLAASVELD]),

  namedPlace('vredesbrug', 'vredesbrug', 'building', 'Vredesbrug, de brug van Willebroek', [
    'known',
    'De naam herinnert aan de Britse 11de Pantserdivisie, die in 1944 langs de vaart trok op weg naar de bevrijding van Antwerpen. In de volksmond heet ze de "Brug der Zuchten", naar de brug in Venetië.',
  ], [
    'Net buiten Blaasveld, in het centrum van Willebroek, ligt de hefbrug over de vaart. Ze staat op de plek van de vroegere sluis. Haar voorganger, een draai- of wipbrug, werd in mei 1940 zwaar beschadigd; jarenlang reed het verkeer over een noodbrug.',
    'De nieuwe brug werd van 1947 tot 1952 gebouwd door de Ateliers de Willebroeck en op 5 mei 1952 ingehuldigd. Omdat ze laag over het water hangt, moet ze voor elk schip open, verscheidene keren per dag. Tot de Ringbrug in 1985–1986 klaar was, moest al het verkeer tussen Mechelen en Dendermonde erover, met veel oponthoud als gevolg.',
    'In 1990 zong Wannes Van de Velde "De Brug van Willebroek", over een man die al zijn afspraken mist omdat de brug openstaat. Sinds 1992 is de brug beschermd als industrieel erfgoed; in 2008 werd ze van legergroen hemelsblauw geschilderd.',
  ], [WIKIPEDIA_VREDESBRUG, WIKIPEDIA_BRUG_SONG]),
  namedPlace('brouwerij-de-valk', 'de-valk', 'trade', 'Brouwerij De Valk', undefined, [
    'Tegenover de kerk stond brouwerij De Valk van de familie Peeters. Philip Peeters, de eigenaar, was in 1775 burgemeester van Blaasveld.',
    'In november 1798, tijdens de Boerenkrijg, was de brouwerij de sterkste stelling van de opstandelingen. De Franse kanonnen schoten ze in brand. De mannen binnen konden alleen ontsnappen omdat Rumold Van Win een raam openbrak, zodat ze via de boomgaard wegkwamen.',
  ], [D4, D2]),

  namedPlace('brouwerij-van-roey', 'van-roey', 'trade', 'Brouwerij Van Roey', undefined, [
    'De brouwerij werd in 1782 gesticht, op de hoek van de Mechelsesteenweg en het huidige Wouters-Lefebvreplein, en reikte tot in de Keizerstraat. Jan Jacobs en Peter De Coster waren de eerste brouwers. Later kwam ze in handen van de familie Boelpaert, en daarna van de familie Van Roey-Slachmuylders. Hun statige herenhuis stond vooraan op het plein.',
    'In 1914 werd een groot deel van de gebouwen verwoest. Alleen de gekanteelde muur en de houten poort naast restaurant Cambrinus bleven nog lang staan; ondertussen zijn ook die verdwenen.',
  ], [D3]),

  namedPlace('het-nuchtere-kalf', 'nuchtere-kalf', 'trade', 'Het Nuchtere Kalf', [
    'probable',
    'Een nuchter kalf is een pasgeboren kalf. Uitbater Jomme Rottiers handelde er ook in.',
  ], [
    'Op de hoek van de Mechelsesteenweg en de Bezelaerstraat hield Jomme Rottiers het café Het Nuchtere Kalf open. Het café staat er nog altijd, maar het veranderde geregeld van naam: DO-RE-MI, In De Kaberdoes, \'t Pallieterke, Hof van Blaesvelt en ondertussen De Plezante Hoek.',
    'Het was een van de 67 herbergen die Blaasveld aan het begin van de 20ste eeuw telde.',
  ], [D3]),

  namedPlace('het-withuis', 'withuis', 'trade', 'Het Withuis', [
    'known',
    'Het witte huis was het oude gemeentehuis, met zijn witte voorgevel, dat recht tegenover het café stond.',
  ], [
    'Het Withuis, vandaag De Kanunnik, is een van de oudste cafés van Blaasveld. Het werd in 1914 vernield en opnieuw opgebouwd.',
    'De wielerclub Blaasveldse Wielervrienden had er zijn lokaal.',
  ], [D3, D1]),

  namedPlace('rubenszaal', 'rubenszaal', 'trade', 'Rubenszaal', undefined, [
    'De Rubenszaal was een feestzaal aan de Mechelsesteenweg. Er vonden teerfeesten plaats van onder meer de fanfare De Vrienden van \'t Recht, bijeenkomsten van de duivenbond en toneelvoorstellingen van toneelkring Groei. Ook de gepensioneerden van de KBG vergaderden er, tot ze naar het nieuwe Parochiaal Centrum verhuisden.',
    'Een van de bekendste uitbaters was Sooike van Smetjes. Op de Vlaamse kermissen in het park van burgemeester Lefebvre was hij een gevreesd dierentemmer.',
    'Begin jaren 1980 sloot de feestzaal. Tot in de jaren 1990 werd ze nog gebruikt als verkoopzaal voor brocante en tweedehandsmeubelen.',
  ], [D3]),

  namedPlace('kerkhof', 'churchyard', 'monument', 'Kerkhof', undefined, [
    'Rond de Sint-Amanduskerk ligt het oude kerkhof, omgeven door een haag. Er liggen oorlogsgraven uit beide wereldoorlogen.',
    'In mei 1945 haalde de gemeente het lichaam van verzetsstrijder Jan Neutjens terug naar Blaasveld en begroef ze hem hier. Beeldhouwer Herman De Cuyper, die verscheidene grafmonumenten op het kerkhof maakte, ligt zelf begraven onder een beuk.',
    'Het Davidsfonds richtte er in 1947 een grafmonument op voor kanunnik Arthur Boon, en de grafkelder van de familie du Trieu de Terdonck, de bouwers van Bel-Air, staat er nog altijd.',
  ], [heritageObject(1830, 'Parochiekerk Sint-Amandus met kerkhof'), D2]),

  namedPlace('borstbeeld-jan-neutjens', 'neutjens-bust', 'monument', 'Borstbeeld van Jan Neutjens', undefined, [
    'Jan Neutjens leidde vanaf november 1941 een groep van negen verzetsstrijders. In de zomer van 1943 werd hij door de Gestapo opgepakt, en op 27 september 1943 werd hij in Antwerpen terechtgesteld.',
    'In juni 1980 werd bij kasteel Bel-Air een bronzen borstbeeld van hem onthuld, gemaakt door Herman De Cuyper.',
  ], [D2, D4]),

  namedPlace('tamme-kastanje', 'chestnut', 'estate', 'Tamme kastanjelaar', undefined, [
    'In het noorden van het oude kasteeldomein, waar vroeger de moestuin van het kasteel lag, staat een reusachtige tamme kastanje. Hij werd rond 1700 geplant.',
    'In 1942 had hij een omtrek van 6,30 meter; in 1977 was dat ongeveer 7,40 meter, bij een hoogte van 26 meter en een kruin van 28 meter breed. Het boek "Merkwaardige bomen van België" noemde hem in 1978 de merkwaardigste tamme kastanje van het land. Datzelfde jaar werd hij als monument beschermd.',
    'De boom raakte meermaals zwaar beschadigd en moest verzorgd worden door boomchirurgen.',
  ], [heritageObject(300161, 'Opgaande kastanje in Domein Blaasveld'), D1]),

  namedPlace('sint-franciscuskapel', 'francis-chapel', 'chapel', 'Sint-Franciscuskapel', [
    'known',
    'De kapel is toegewijd aan Sint-Franciscus Xaverius, de 16de-eeuwse missionaris in Oost-Azië. Een van de altaarstukken toont hem.',
  ], [
    'Op het domein van het verdwenen kasteel staat een kleine kapel met een ongewone veelhoekige plattegrond, spitsboogvensters en een deur met een engelenkopje in de sluitsteen. Over haar ouderdom zijn de bronnen het niet eens. Volgens de Inventaris Onroerend Erfgoed zou ze in 1807 gebouwd zijn; dan zijn de gotische deur en vensters een heel vroeg voorbeeld van neogotiek. Maar volgens "900 jaar Blaasveld" staat er al een kapel op de Ferrariskaart van de jaren 1770 en op een kaart van 1781.',
    'De kapel gaat misschien terug op de slotkapel van het kasteel. Binnen ligt een altaarsteen uit de 14de eeuw die uit die kapel zou komen. Sinds 1998 is ze beschermd als monument.',
  ], [heritageObject(200797, 'Domein Blaasveld: Sint-Franciscus-Xaveriuskapel'), D1]),

  namedPlace('kapel-veertienbunders', 'veertienbunders-chapel', 'chapel', 'Kapel van de Veertienbunders', undefined, [
    'Aan de rand van het Broek staat de kapel van Onze-Lieve-Vrouw van de Veertienbunders. Volgens de overlevering vond Michaël van Breedam hier rond 1650 bij het turfsteken een Mariabeeldje, dat aan een eik werd gehangen. Toen in de strenge winter van 1760 alleen de vijver van die vondst niet dichtvroor, kreeg het beeldje een kapel van hout en leem met een strooien dak.',
    'De stenen kapel van nu kwam er vanaf 1860. Bedevaarders baden er voor genezing van oogkwalen en koorts, en bonden hun kwaal met koordjes, lintjes en stukjes stof af aan het ijzeren poortje.',
    'In de Tweede Wereldoorlog stond de kapel maandenlang onder water, nadat het Belgische leger de streek had laten overstromen. Het oorspronkelijke beeldje ging verloren bij een brand; beeldhouwer Bernaerts uit Blaasveld maakte een nieuw.',
  ], [KAPELLETJES_2024, D1, chapelRecord(78157, 'Kapel Onze-Lieve-Vrouw van de Veertien Bunders')]),

  namedPlace('kapel-heihoek', 'heihoek-chapel', 'chapel', 'Kapelleke van de Heihoek', [
    'known',
    'Voluit heet ze de kapel van Onze-Lieve-Vrouw van Gedurige of Altijddurende Bijstand, naar een Byzantijnse icoon in Rome. De paters redemptoristen maakten die naam populair met hun volksmissies.',
  ], [
    'In oktober 1901 vroeg landbouwer Petrus Johannes Bernaerts aan de gemeente om 15 vierkante meter grond te kopen en er een kapel op te bouwen. In december kreeg hij de laatste goedkeuring. Waarom hij ze bouwde, schreef hij niet op. Volgens het verhaal was het na een reeks sterfgevallen in de familie, maar bewijzen daarvan zijn niet gevonden.',
    'Binnen hangt een ongewone kruisweg van ingelijste prenten, gedrukt bij Turgis in Parijs, met opschriften in het Frans, Spaans en Engels. Tijdens de Eerste Wereldoorlog kwamen buurtbewoners er elke middag de rozenkrans bidden.',
    'Sinds 1998 is de kapel beschermd als monument.',
  ], [KAPELLETJES_2024, heritageObject(1819, 'Kapel Onze-Lieve-Vrouw Gedurige Bijstand')]),

  namedPlace('kapel-ten-berg', 'ten-berg-chapel', 'chapel', 'Kapel van Onze-Lieve-Vrouw ten Berg', undefined, [
    'Op het vroegere domein van kasteel Ten Berg, nu een parking, staat een bakstenen kapel met een leien zadeldak. Ze werd in 1887 gebouwd door A. Lefebvre, uit de burgemeestersfamilie die op het kasteel woonde. Binnen staat een Mariabeeld op een neogotisch altaar en hangt een ex voto uit 1886.',
    'De kapel was de laatste halte van de jaarlijkse Sacramentsprocessie en werd dan versierd met guirlandes. In 1964 trok die processie voor het laatst door Blaasveld. De kapel raakte in verval, en werd in 1987 hersteld en opnieuw ingewijd.',
  ], [KAPELLETJES_2024, heritageObject(1828, 'Onze-Lieve-Vrouwekapel')]),

  namedPlace('museum-herman-de-cuyper', 'de-cuyper-house', 'building', 'Huis van Herman De Cuyper', undefined, [
    'Beeldhouwer Herman De Cuyper werd op 22 november 1904 in Blaasveld geboren en stierf er op 17 juni 1992. Hij hakte vooral rechtstreeks in steen en hout, en het moederschap was zijn grote thema.',
    'Zijn werken worden bewaard in zijn huis aan de Mechelsesteenweg 249, dat een museum werd.',
  ], [D2, MUSEUM_DE_CUYPER]),

  namedPlace('duitse-bunkers', 'bel-air-bunkers', 'monument', 'Duitse bunkers in het park van Bel-Air', undefined, [
    'In september 1914 liep hier de Belgische loopgravenlinie van de vaart tot aan het kasteel. Op 4 september sloegen de Belgen een eerste Duitse aanval af; op 10 oktober viel Antwerpen.',
    'In 1916–1917 bouwden de Duitsers langs de oude Belgische verdedigingswerken een eigen bunkerlinie, de Südabschnitt van de Stellung Antwerpen, over zo\'n 15 kilometer van Bornem tot Blaasveld. In het park van Bel-Air liggen er nog vijf: een schuilplaats voor manschappen, twee observatieposten en twee geschutsbunkers voor veldkanonnen. Om ze te camoufleren werden er betonspatten op aangebracht.',
    'Sinds 2019 zijn de bunkers beschermd als monument.',
  ], [heritageObject(309043, 'Duitse bunkers Südabschnitt in kasteelpark Bel Air')]),

  namedPlace('station-blaasveld', 'station', 'building', 'Station Blaasveld', undefined, [
    'De spoorlijn van Mechelen naar Sint-Niklaas en Terneuzen loopt dwars door Blaasveld. Al in 1870 kwam er een halte Tisselt-Blaasveld, bij de overweg aan de Tisseltbaan.',
    'Op 20 mei 1951 opende er een halte in Blaasveld zelf. In 1977 stapten er op een weekdag gemiddeld zo\'n 125 reizigers op, in 1983 nog 90. Op 3 juni 1984 stopten de reizigerstreinen er voorgoed. De bushalte "Station" herinnert er nog aan.',
  ], [WIKIPEDIA_STATION, OVNL_TISSELT]),

  namedPlace('basketpleintje', 'basketball', 'sport', 'Basketpleintje bij de kerk', undefined, [
    'In de jaren 1960 wilden een paar jonge Blaasveldenaars een basketbalclub, maar in het dorp lag geen enkel terrein. Met apotheker Erik Schuermans als trekker begon BBC Blaasveld in het college van Kapelle-op-den-Bos, en daarna in Battel, waar de spelers het terrein verlichtten met de koplampen van hun auto\'s.',
    'Later legde de gemeente een terrein aan bij de kerk. Omkleden deed men in café Cambrinus: de eigen spelers in de keuken, de bezoekers in het kolenkot. Veel kerkgangers bleven na de mis supporteren.',
    'Onder coach Jef Bogaerts werd de club kampioen in 1971, 1973 en 1976 en promoveerde ze naar eerste provinciale. Daarvoor moest ze naar een zaal in Willebroek verhuizen. Na een fusie met Basket Tisselt ging de club op in het huidige Basket Willebroek.',
  ], [D3]),
]
