# Place names (Plaatsnamen page)

Facts behind `src/domains/places/infrastructure/named-places.data.ts`. Positions are in the gazetteer; most were looked up in OpenStreetMap (Nominatim) in December 2026.

## Sources

- Inventaris Onroerend Erfgoed:
  - Toegangsdreef Scheyvaertshof: https://inventaris.onroerenderfgoed.be/erfgoedobjecten/305028
  - Kasteel Ten Berg, Mechelsesteenweg 300-302: https://inventaris.onroerenderfgoed.be/erfgoedobjecten/1827
  - Ontginningsweg Heihoek: https://inventaris.onroerenderfgoed.be/erfgoedobjecten/305120
  - Kerkweg naar Blaasveld ("Kebbing Straatje"): https://inventaris.onroerenderfgoed.be/erfgoedobjecten/305020
  - Doorsteekweg naar Kleine Heide ("Rommekens"): https://inventaris.onroerenderfgoed.be/erfgoedobjecten/305072
  - Dreven: Lindendreef 305034, Kasteeldreef 305039, Molendreef 305031, Drevennetwerk 306197, Toegangsdreef 't Fonteintje 305228, Doorsteekweg Schotelveld 305197
  - Bunkers in the Bel-Air park: https://inventaris.onroerenderfgoed.be/erfgoedobjecten/309043
- Agentschap Natuur en Bos, folder Blaasveldbroek (May 2023): https://www.natuurenbos.be/sites/default/files/2023-06/Folder_Blaasveldbroek.pdf
- Wikipedia (nl): https://nl.wikipedia.org/wiki/Blaasveld and https://nl.wikipedia.org/wiki/Hazewinkel_(roeibaan)
- 900 jaar Blaasveld, deel 1 and deel 2 (see the other notes)

## Facts per place

- **Scheyvaertshof**: at the edge of the Mezenbroek, reached by a straight half-paved avenue of summer oaks. The road is on the Villaret map (1745) and the Ferraris map (1770–1778), running from Kasteel Blaasveld through the broek to an isolated farm marked "cense". The inventory *suggests* ("doen vermoeden") a reclamation farm of the castle. Now houses the visitor centre (Onthaalcentrum Het Broek). **No source explains the name.**
- **Hazewinkel**: Wikipedia: the name comes from the cadastral place where the sand was extracted. Expropriations 1969; rowing course (8 lanes, Olympic type) opened 29 May 1975; domain 300 ha; World Rowing Championships 1980 and 1985; lies on Heindonk and Blaasveld. **No source explains the name itself**; the "winkel = hoek" reading on the site is offered as a possibility only.
- **Putten van Lacourt / Vekeputten / Park van Lacourt**: ponds left by peat extraction on a fairly large scale (inventory text quoted in search snippets). Park van Lacourt in the south-west of the domain, a 20th-century villa on the site of the original castle. Wikipedia: the castle finally came to the families Leysen, Blanche Leysen and Lacourt, who had it demolished (illegally) in 1946. That the ponds and park are named after this family is **an inference**, marked "vermoedelijk" on the site.
- **Kasteel Ten Berg**: originally a farm, rear-fief (achterleen) of the lordship of Blaasveld, expanded into a speelhuis. Destroyed 1914; rebuilt to a design by Cyrille Van den Bergh, gable stone dated 1922 (the timeline says 1921, from deel 1). Now a restaurant. Chapel OLV ten Berg built 1887 by A. Lefebvre, restored and reconsecrated 1987 (deel 1). **No source explains the name**; "bij de berg" is the plain reading.
- **Heihoek**: straight road from the Kasteeldreef south across the Mechelsesteenweg to the chapel; a monumental avenue to the Grote Heide on the Villaret and Ferraris maps; Vandermaelen calls it "Avenue". Chapel 1901 by Petrus Johannes Bernaerts (deel 1).
- **Kleine Heide**: hamlet with farms; the "Rommekens" path on the Popp map links it to the castle. Vijverhoeve: Louis Van Baelen (deel 2).
- **Kebbingen**: "Kebbing Straatje" on the Popp map for the church path along the Zwarte Beek. **No source explains the name.**
- **Blaasveldbroek**: 160 ha (Wikipedia). Sub-areas on the ANB map: Mezenbroek, Kleine Broek, Arkenbos, Tien Honden, Vossenberg (a sand dune, deel 1), Schoem, Park van Lacourt, Vekeputten. **No source explains these names.**
- **Molenhof**, **Veertienbunders**, **De dries**, **Krekelenberg**, **Bel-Air**: deel 1 and deel 2 (see those notes).

## Not used

- Vossenberg, Schoem, Tien Honden, Arkenbos and 't Fonteintje have no position of their own on the map: no reliable coordinates were found.
- The Overpass API (overpass-api.de) refused queries in December 2026; overpass.kumi.systems returned a runtime error.

## Buildings, monuments and sport (added December 2026)

Positions: OpenStreetMap via Nominatim and the Overpass API (house numbers, the artwork node of the Broekventje, the soccer pitches on the Broekstraat, the Vredesbrug). The Heilig Hartbeeld has no node; its position is the centre of the contour in the inventory (object 216049, accurate to 15 m), converted from Lambert 72 to 51.05621, 4.37187.

- **Sint-Amanduskerk**: Inventaris Onroerend Erfgoed 1830 (Mechelsesteenweg 129): parish probably late 12th century, dependent on Heffen; chapel founded 1323 by Pipenpoy; destroyed by floods and the Geuzen, rebuilt 1631 by Cosmas de Prant and Margaretha de Hornes; enlarged 1864–1868 by J. Schadde keeping the old choir; heavily damaged 1914 (fighting around fort Breendonk); rebuilt to a design by E. Careels; font 1543, baroque high altar, de Prant gravestones; war graves. Deel 1: own priest from 1618 (before, the priest of Willebroek); Schadde's church finished 1865 (quote of pastor Pelgrims); Careels made the plans in 1921; relic of Blasius; Amandus founded the first churches in Belgium and northern France and was bishop of Maastricht. Deel 4: reconsecrated 22 November 1922. Note: the sources disagree on the year of the rebuilding. Deel 4 (read in full, December 2026): "Pas in 1618 werd ze heropgebouwd onder impuls van kasteelheer Cosmas de Prant, grotendeels betaald via een belasting op bier." Deel 1 and the inventory: rebuilt in 1631 by Cosmas de Prant and Margaretha de Hornes; deel 1 gives 1618 only as the year of the own priest. The site follows both, as the story "Een kerk gebouwd op bier" does: rebuilt in 1618, restored again in 1631.
- **Oud gemeentehuis**: inventory 1823 (Mechelsesteenweg 118): built 1922 opposite the church to replace the one of 1913 destroyed in 1914; later post office, then a home for people with a mental disability; neoclassicist, colossal pilasters. Deel 1: first town hall 1835 under Wouters de Jauche (white front, petroleum lantern), ruin sold for demolition to Carolus Verschueren; new one next to the parsonage in use in 1921; stone stair of five steps, council room over the full width. Deel 2: bronze plaque 1955. VRT 2024: sold with the parsonage for flats.
- **Pastorij**: inventory 1824 (Mechelsesteenweg 120): built 1922, replacing the one of 1869 (L. Blomme; deel 1 says 1871) destroyed in 1914; five bays, triangular pediment with oval window. Deel 1: empty after the death of pastor Suykens (2013), church councils merged, sold with the town hall. Deel 4: confiscated as "zwart goed", returned under Napoleon.
- **Heilig Hartbeeld**: inventory 216049: sandstone, south-west of the church, relief of a mourning figure by a fallen soldier, inscription "Hulde van Blaesvelt aan het H. Hart en aan zijn helden 14-18", signed H. De Cuyper. Deel 4: unveiled 24 August 1929, paid by public subscription.
- **Broekventje**: standbeelden.be/standbeeld/664: by Vincent Leboda, French natural stone, Wouters-Lefebvreplein behind the church, gift of the Moeremans family, unveiled 23 May 1998 (note of 2014); the biscuit is 14 cm (the page dates the biscuit 1975; deel 2 says 11 September 1976, which the site uses). OSM node 3797639817 also names Leboda.
- **Restoration 2025**: only the headline of several news items was read ("Restauratie van Broekventje en Heilig Hartbeeld in Blaasveld gestart", Radio Reflex 13 August 2025, also on willebroek.be and rtv.be, which refused automated reading).
- **Sint-Jorisschool**: blaasveld.be/sint-jorisschool (Mechelsesteenweg 226). No history of the school itself was found; the place tells the history of schooling in the village: deel 2 (first school 1808 at the Zwarte Beek opposite Bel-Air; boys' school in the Schoolstraat, now Hinxelaar, 19 August 1962; Jan Baptist Boon), deel 1 (1846: 77 boys and 49 girls; 1906 figures), deel 2 on Albert Lefebvre (school 1890, girls' school 1897).
- **FC Blaasveld**: deel 3 (first football field 1950, club founded 2 June 1968, 4–0 against Walem, De Kebbingen on the Broekstraat since 2010); nl.wikipedia "FC Blaasveld" (stamnummer 7325, blue and white); rfcblaasveld.be ("Voetbal onder de kerktoren"; news of 21 June 2026 about a new artificial pitch).
- **Vredesbrug**: nl.wikipedia "Vredesbrug (Willebroek)" (the page "Brug van Willebroek" redirects there) and en.wikipedia "De Brug van Willebroek" (the song, 1990).

Skipped for lack of history: the **Parochiaal Centrum** (only that it was founded in 1971 for the village's associations, blaasveld.be, and registered as a vzw on 1 October 1972, Mechelsesteenweg 230), other sports clubs (no sources beyond names: zaalvoetbal, BBC Blaasveld; the first basketball club played in Battel).

## Second round: breweries, cafés, monuments, station (December 2026)

Deel 3 was downloaded and read in full this time (the PDF is over 10 MB). Its own sources: F. Moeremans, *Blaasveld mijn dorp* (1977); K. De Decker, *Blaasveld en de zuivelfabriek Sint-Jozef* (2006); J. Van Dijck, *50 herbergen & cafés in Blaasveld* (2005).

- **Brouwerij De Valk**: deel 4 (strongest position of the insurgents in 1798, the Peeters family, Rumold Van Win breaks a window, escape through the orchard); deel 2 (Philip Peeters, mayor 1775, owner). Position: the existing approximate gazetteer entry.
- **Brouwerij Van Roey**: deel 3: founded 1782 on the corner of the Mechelsesteenweg and the W. Lefebvreplein, reaching to the Keizerstraat; first brewers Jan Jacobs and Peter De Coster; then Boelpaert, then Van Roey-Slachmuylders; largely destroyed 1914; the crenellated wall and wooden gate next to restaurant Cambrinus survived for a long time, now gone; the family's mansion on the plein. The gazetteer position moved to that corner (next to New Cambrinus in OSM); it was further east before.
- **Het Nuchtere Kalf**: deel 3: on the corner of the Mechelsesteenweg and the Bezelaerstraat, run by Jomme Rottiers, who also traded in newborn calves; still there under other names (DO-RE-MI, In De Kaberdoes, 't Pallieterke, Hof van Blaesvelt, De Plezante Hoek). Position: the crossing of the two streets on the site's street map, approximate.
- **Het Withuis**: deel 3: one of the oldest cafés, now De Kanunnik; destroyed in 1914 and rebuilt; named after the old town hall that stood opposite; local of the Blaasveldse Wielervrienden. Position: OSM node "De kanunnik".
- **Rubenszaal**: deel 3: party hall on the Mechelsesteenweg (teerfeesten of De Vrienden van 't Recht, the pigeon fanciers, toneelkring Groei); Sooike van Smetjes, animal tamer at the Flemish kermis in Lefebvre's park; the KBG met in zaal Den Hert and then in the Rubenszaal opposite, before moving to the new Parochiaal Centrum; closed in the early 1980s, a second-hand sales room until the 1990s. Postcards: "Blaasveld - Mechelsche steenweg - Rubenszaal" (delcampe.net). No house number found; placed at the new-build "Rubenspark" (Mechelsesteenweg 286–290), which probably took its name: approximate.
- **Kerkhof**: inventory 1830 (hedged churchyard, war graves of both world wars); deel 2 (Neutjens reburied May 1945; De Cuyper under a beech and his grave monuments; Arthur Boon's monument 1947; du Trieu vault); OSM relation "Begraafplaats Blaasveld" around the church. The dot sits east of the church, approximate.
- **Borstbeeld Jan Neutjens**: deel 2 (bronze bust by De Cuyper, unveiled June 1980 at Bel-Air; Neutjens' resistance), deel 4. Position: OSM node 5593601648.
- **Tamme kastanjelaar**: inventory 300161: planted around 1700 where the castle's kitchen garden was; girth 6.30 m in 1942, about 7.40 m in 1977 (26 m high, crown 28 m); "Merkwaardige bomen van België" (1978); protected landscape 1942, monument 1978; surgical treatment after damage. Deel 1 gives a girth of 8.42 m in 1978 (used on the timeline); the place uses the inventory figures.
- **Sint-Franciscuskapel**: inventory 200797 (Sint-Franciscus-Xaveriuskapel): polygonal plan, pointed windows, angel's head on the keystone; founding 1807 according to the literature; perhaps the successor of the castle chapel, 14th-century altar stone said to come from it; altarpieces of Francis Xavier; protected 1998.
- **Huis van Herman De Cuyper**: deel 2 (born 22 November 1904, died 17 June 1992, direct carving, motherhood; works kept in his house, Mechelsesteenweg 249); museum page. No survey gives number 249: placed between 245 and 286, approximate.
- **Duitse bunkers**: inventory 309043 (five WWI bunkers of the Südabschnitt, 1916–1917, Bornem to Blaasveld; Belgian trench line from the canal to the castle in 1914; attack of 4 September 1914; Antwerp fell 10 October; protected 2019). Position: OSM bunker nodes in the park.
- **Station Blaasveld**: nl.wikipedia "Station Blaasveld" (stop on line 54, km 6.9, opened 20 May 1951, closed 3 June 1984; weekday boardings 125 in 1977, 90 in 1983; coordinates 51°3′23″N 4°22′32″E); OV in Nederland wiki "Tisselt-Blaasveld" (opened 28 July 1870 at the level crossing on the Tisseltbaan, closed 1984; bus stop "Station"). Whether the 1951 stop replaced Tisselt-Blaasveld is not said.
- **Basketpleintje (BBC Blaasveld)**: deel 3 (started in the 1960s with pharmacist Erik Schuermans; Kapelle-op-den-Bos, then Battel by headlights; a court by the church, changing in café Cambrinus; coach Jef Bogaerts, titles 1971, 1973, 1976; moved to the Piepel in Willebroek; merged with Basket Tisselt into Basket Willebroek). Position: the OSM basketball pitch south of the church (it may be a later court on the same spot).
- **FC Blaasveld** (added): deel 3 (first field inaugurated by pastor De Roeck on 5 March 1950; FC Blauw Wit 1954 after Rik Janssens' laundry; FC Blaasveld 2 June 1968, local café De Ster, Dorpsstraat 8, the old field next to the parsonage garden; first official match 14 September 1969, 4–0 against Walem; champions in the first two seasons).
- **Sint-Jorisschool** (added): deel 3 calls the village's lagere school "nu de Sint-Jorisschool".

Not added, for lack of a position or of history:
- **Zuivelfabriek Sint-Jozef**: deel 3 has its history (founded 8 June 1907 by the farmers' association; trucks collecting milk from Blaasveld to Mechelen in the 1950s; café De Melkerij opposite, local of the archers Recht voor de Vuist and the Rallyclub De Veertienbunders); an archive index gives 1907–1964, deel 2 a bankruptcy in 1963. Where it stood was not found.
- **De Rozelaer**: deel 3 (named after the rose on its side wall, "bij Mie Patteet", covered bowling lane behind, De Lustige Bolders founded there in 1891, Geburenkring, Palingvrienden); only "on the Mechelsesteenweg", long gone.
- **Rijkswachtkazerne** and **Vijverhoeve**: nothing beyond the single lines in deel 2.
