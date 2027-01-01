import type { EventIllustration, Picture } from '../domain'

const COMMONS = 'https://upload.wikimedia.org/wikipedia/commons'
const COMMONS_FILE = 'https://commons.wikimedia.org/wiki/File:'
// A hand-coloured copy of the Harrewijns engraving, as printed in the brochure "900 jaar Blaasveld".
const CASTLE_IN_COLOUR = '/images/kasteel-van-blaasveld-ingekleurd.png'

const BLAASVELD_MIJN_DORP = 'Uit het boek "Blaasveld mijn dorp" van Freddie Moeremans'

const picture = (value: Picture): EventIllustration => ({ kind: 'picture', picture: value })

/**
 * Pictures and coats of arms that tell an event better than its spot on a map, by event id.
 */
export const EVENT_ILLUSTRATIONS: Readonly<Record<string, EventIllustration>> = {
  'pipenpoy': { kind: 'drawn', emblem: 'pipenpoy' },
  'tencke': { kind: 'drawn', emblem: 'tencke' },
  'first-church': picture({
    src: '/images/sint-amandus-beeld.png',
    width: 340,
    height: 293,
    alt: 'Wit beeld van de heilige Amandus als bisschop met mijter, met in zijn hand een klein, gekleurd model van een kerk',
    caption: 'Sint-Amandus in de kerk van Blaasveld, met in zijn hand wat de oorspronkelijke kerk zou zijn',
    credit: 'Beeld in de Sint-Amanduskerk',
  }),
  'church-rebuilt': picture({
    src: `${COMMONS}/thumb/e/ec/Kerk%2C_reproductie_uit_schetsboek_D.Verrijk_-_Blaasveld_-_20318346_-_RCE.jpg/960px-Kerk%2C_reproductie_uit_schetsboek_D.Verrijk_-_Blaasveld_-_20318346_-_RCE.jpg`,
    width: 960,
    height: 768,
    // The sketchbook page holds three village views; only the one titled "Dorp Blaasveld in Brabant" is shown.
    crop: { x: 436, y: 186, width: 430, height: 324 },
    alt: 'Pentekening van het dorp Blaasveld met de kerktoren boven de bomen',
    caption: '"Dorp Blaasveld in Brabant": de kerk van de Prants, getekend door Dirk Verrijk (1734–1786)',
    credit: 'Rijksdienst voor het Cultureel Erfgoed, foto Jaap Rozema',
    license: 'CC BY-SA 4.0',
    sourceUrl: `${COMMONS_FILE}Kerk,_reproductie_uit_schetsboek_D.Verrijk_-_Blaasveld_-_20318346_-_RCE.jpg`,
  }),
  'storm-2024': picture({
    src: '/images/onweer-broek.jpg',
    width: 1268,
    height: 951,
    alt: 'Een grote boom ligt geveld en gespleten over een wandelpad in het Broek, tussen wegwijzers en een infobord',
    caption: 'Een omgewaaide boom versperde het pad in het Broek na het noodweer van 9 juli 2024',
    credit: 'Eigen foto, juli 2024',
  }),
  'harrewijns': picture({
    src: `${COMMONS}/6/64/Kasteel_van_Blaasveld.jpg`,
    width: 999,
    height: 538,
    alt: 'Gravure van het omgrachte kasteel van Blaasveld met toren, slotbrug, poortgebouw en een vaandel',
    caption: '"Castellum Blaesvelt", gravure van Jacobus Harrewijns naar Jan van Croes',
    credit: 'Jacobus Harrewijns',
    license: 'Publiek domein',
    sourceUrl: `${COMMONS_FILE}Kasteel_van_Blaasveld.jpg`,
  }),
  'mayor-dynasty': picture({
    src: `${COMMONS}/thumb/7/74/Blaesvelt._Une_vue_au_parc_du_ch%C3%A2teau_Den_berg%2C_GP004346.jpg/960px-Blaesvelt._Une_vue_au_parc_du_ch%C3%A2teau_Den_berg%2C_GP004346.jpg`,
    width: 960,
    height: 628,
    alt: 'Oude prentkaart van het park van kasteel Den Berg met hoge bomen en een kapelletje',
    caption: 'Het park van kasteel Den Berg, het huis van de burgemeestersfamilie, op een prentkaart van rond 1907',
    credit: 'Thomas Baggerman, uitgeverij Hendrix; KU Leuven Libraries',
    license: 'Publiek domein',
    sourceUrl: `${COMMONS_FILE}Blaesvelt._Une_vue_au_parc_du_château_Den_berg,_GP004346.jpg`,
  }),
  'bel-air': picture({
    src: `${COMMONS}/thumb/2/2f/Kasteel_Bel_Air%2C_Blaasveld.jpg/960px-Kasteel_Bel_Air%2C_Blaasveld.jpg`,
    width: 960,
    height: 540,
    alt: 'Kasteel Bel-Air in Blaasveld, een wit landhuis in een park',
    caption: 'Kasteel Bel-Air aan de Mechelsesteenweg in 2018',
    credit: 'Funkyxian',
    license: 'CC BY-SA 4.0',
    sourceUrl: `${COMMONS_FILE}Kasteel_Bel_Air,_Blaasveld.jpg`,
  }),
  'new-uses': picture({
    src: `${COMMONS}/thumb/3/3b/Willebroek_Mechelsesteenweg_120-118_-_264067_-_onroerenderfgoed.jpg/960px-Willebroek_Mechelsesteenweg_120-118_-_264067_-_onroerenderfgoed.jpg`,
    width: 960,
    height: 610,
    alt: 'Zwart-witfoto van de pastorie en het oude gemeentehuis naast elkaar aan de Mechelsesteenweg, twee bakstenen gebouwen met een puntgevel',
    caption: 'De pastorie (links) en het oude gemeentehuis (rechts) aan de Mechelsesteenweg in 1993, allebei van rond 1922',
    credit: 'Onroerend Erfgoed, Vlaamse Gemeenschap',
    license: 'CC BY 4.0',
    sourceUrl: `${COMMONS_FILE}Willebroek_Mechelsesteenweg_120-118_-_264067_-_onroerenderfgoed.jpg`,
  }),
  'windmill': picture({
    src: '/images/windmolen.jpg',
    width: 653,
    height: 951,
    focus: 'center 40%',
    alt: 'Zwart-witfoto van een houten standaardmolen met vier wieken op een bok van balken',
    caption: 'De standaardmolen van Blaasveld',
    credit: BLAASVELD_MIJN_DORP,
  }),
  'new-bell': picture({
    src: '/images/nieuwe-klok.jpg',
    width: 657,
    height: 951,
    focus: 'center 75%',
    alt: 'Zwart-witfoto van een grote klok met bloemen versierd in de kerk, met een priester in koorkleed en enkele misdienaars ernaast',
    caption: 'De nieuwe klok Amandus in de kerk, klaar om ingezegend te worden in 1950',
    credit: BLAASVELD_MIJN_DORP,
  }),
  'lustige-bolders': picture({
    src: '/images/lustige-bolders-1966.jpg',
    width: 801,
    height: 577,
    alt: 'Zwart-witte groepsfoto van een dertigtal mannen en vrouwen in drie rijen in een tuin, de mannen achteraan met een bolhoed op',
    caption: 'De laatste bolders, met hun bolhoeden, bij het 75-jarig bestaan van de vereniging in 1966',
    credit: 'Uit de brochure "900 jaar Blaasveld", deel 3 (Gemeente Willebroek, 2025)',
  }),
  'church-consecrated': picture({
    src: `${COMMONS}/thumb/3/3b/Willebroek_Mechelsesteenweg_129_-_264068_-_onroerenderfgoed.jpg/960px-Willebroek_Mechelsesteenweg_129_-_264068_-_onroerenderfgoed.jpg`,
    width: 960,
    height: 627,
    alt: 'De heropgebouwde Sint-Amanduskerk met haar spitse toren',
    caption: 'De heropgebouwde Sint-Amanduskerk in 1993',
    credit: 'Onroerend Erfgoed, Vlaamse Gemeenschap',
    license: 'CC BY 4.0',
    sourceUrl: `${COMMONS_FILE}Willebroek_Mechelsesteenweg_129_-_264068_-_onroerenderfgoed.jpg`,
  }),
  'castle-demolished': picture({
    src: CASTLE_IN_COLOUR,
    width: 631,
    height: 316,
    alt: 'Gravure van het omgrachte kasteel van Blaasveld met toren, slotbrug en poortgebouw',
    caption: 'Het oude kasteel op een met de hand ingekleurde versie van de gravure van Jacobus Harrewijns uit 1687. Een groot deel ervan was al vóór 1946 afgebroken',
    credit: 'Jacobus Harrewijns, ingekleurd; uit de brochure "900 jaar Blaasveld" (Gemeente Willebroek, 2025)',
  }),
  'chiro': { kind: 'drawn', emblem: 'chiro' },
  'fc-blaasveld': picture({
    src: '/images/fc-blaasveld-logo.png',
    width: 400,
    height: 400,
    whiteBackground: true,
    alt: 'Blauw logo van FC Blaasveld met de letters FB boven het woord blaasveld en het nummer 7325',
    caption: 'Het logo van FC Blaasveld uit 2002',
    credit: 'FC Blaasveld',
    sourceUrl: 'https://toppng.com/uploads/preview/fc-blaasveld-vector-logo-11573864512kfieno3bpd.png',
  }),
  'chestnut-protected': picture({
    src: `${COMMONS}/thumb/c/c2/Willebroek_Broekstraat_Indrukwekkende_tamme_kastanje_in_het_voormalige_kasteeldomein_Blaasveld_-_229165_-_onroerenderfgoed.jpg/960px-Willebroek_Broekstraat_Indrukwekkende_tamme_kastanje_in_het_voormalige_kasteeldomein_Blaasveld_-_229165_-_onroerenderfgoed.jpg`,
    width: 960,
    height: 1280,
    focus: 'center 55%',
    alt: 'De dikke, gedraaide stam van de oude tamme kastanje op het kasteeldomein',
    caption: 'De beschermde tamme kastanje op het voormalige kasteeldomein in 2015',
    credit: 'Koen Himpe, Onroerend Erfgoed',
    license: 'CC BY 4.0',
    sourceUrl: `${COMMONS_FILE}Willebroek_Broekstraat_Indrukwekkende_tamme_kastanje_in_het_voormalige_kasteeldomein_Blaasveld_-_229165_-_onroerenderfgoed.jpg`,
  }),
}
