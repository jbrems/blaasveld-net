# Other sources

Single sources used for one or two items on the site.

## Kasteel Bel-Air, the old parsonage and the old town hall (2024)

- VRT NWS, 24 September 2024: https://www.vrt.be/vrtnws/nl/2024/09/24/nieuwe-invulling-kasteel-bel-air-en-oude-pastorij-en-oude-gemeen/
- The council approved new uses: a coworking space for start-ups and companies in Kasteel Bel-Air, with a pavilion for weddings and receptions at the back; the old parsonage and the old town hall were sold and will hold 13 flats. (Timeline event "Nieuw leven voor oude gebouwen".)

## The Ferraris map

- Catalogue page of Digitaal Vlaanderen: https://www.vlaanderen.be/datavindplaats/catalogus/ferrariskaart-kabinetskaart-der-oostenrijkse-nederlanden-en-het-prinsbisdom-luik-1771-1778 (Kabinetskaart der Oostenrijkse Nederlanden, 1771–1778; rights shared by KBR and Digitaal Vlaanderen). The site links here for the map itself; what it shows around Blaasveld is in [road-mechelen-dendermonde.md](road-mechelen-dendermonde.md).

## Postnummers: 2662 (1969) and 2830 (1990)

- Belgisch Staatsblad, 5 September 1969, pp. 8309–8316: the first list of postnummers, one per municipality. Scan: https://www.ejustice.just.fgov.be/mopdf/1969/09/05_1.pdf#page=49
- Transcription (2025, volunteers; illegible codes reconstructed from location): https://rumores.eu/postcodes/numerical.html — Willebroek 2660, Heindonk 2661, Blaasveld 2662, Tisselt 2668. Checked against the scan: "2662 Blaasveld" is on p. 8309 (PDF page 49), in the rightmost column of the alphabetical list.
- Codes stayed unchanged through the mergers of 1977; the reform of 1 October 1990 gave Blaasveld 2830 with the rest of Willebroek (https://nl.wikipedia.org/wiki/Postnummers_in_Belgi%C3%AB, https://fr.wikipedia.org/wiki/Code_postal_en_Belgique). No exact day for the 1969 introduction found.
- Used for timeline events "Postnummer 2662" and "Postnummer 2830" and the fun fact "Blaasveld had een eigen postnummer".

## Noodweer of 9 July 2024

- Not a named storm: a severe thunderstorm with strong gusts on Tuesday 9 July 2024.
- RTV, 11 July 2024: https://www.rtv.be/actualiteit-en-nieuws/crisiscel-brengt-schade-willebroek-kaart-fonteinstraat-hard-getroffen — the Willebroek crisis cell mapped the damage; around the Fonteinstraat (Blaasveld) 37 trees were lifted by the gusts and all had to be felled at once; 16 houses in the Kapellenboslaan were badly damaged.
- A Willebroek news page (willebroek.be/nl/nieuws/code-oranje, now offline) said Blaasveldbroek stayed closed for safety because of storm damage after the parks reopened. Only seen as a search snippet; the site owner photographed the fallen trees in the Broek at the time.
- No source found that ties this storm (or Storm Eunice, 18 February 2022, when a big tree fell on the dorpsplein: https://www.rtv.be/stormschade-onze-regio) to the damage on the protected tamme kastanje.
- Used for the timeline event "Noodweer in het Broek".

## The elevation map (Hoogtekaart)

- Digitaal Hoogtemodel Vlaanderen II, DTM 1 m (ground without buildings and trees), Digitaal Vlaanderen: https://geo.api.vlaanderen.be/DHMV/wcs, layer `DHMVII_DTM_1m`. Surveyed by airborne laser 2013–2015. Heights in metres TAW.
- Drawn by `scripts/build-elevation-map.mjs`, for a wider area than `/kaart`: four times as high (the extent in `street-map.data.ts` plus 300%) and from longitude 4.04 to 4.54, west of Dendermonde to east of Mechelen. About 35 by 18.4 km, one pixel per 5 m. All old maps share this limit; the four HISTCART layers were checked to have imagery at Dendermonde, at Mechelen and in the north-west corner. The pins of both towns are on their Grote Markt (OpenStreetMap). The range inside Blaasveld is measured at 1.9 m. Consulted December 2026.
- Whole map: 20% lies above 13.8 m, the top of the colour scale, mostly in the north and the south, up to about 37 m. 0.09% lies below 0 m: parts of the Rupel, docks and the pits north of it.
- Two spots are not ground and are left out of the range in the legend: 252 m at 51.0950, 4.4420 and 144 m at 51.0342, 4.4842. They cover a tiny part of the map. **What they are was not looked up**.
- Within the area of `/kaart`: 1.0 to 18.2 m, nothing below 0 m; the ramps of the bridge over the canal in the south-west lie above 13.8 m.
- Inside Blaasveld: lowest 1.2 m, in the Broek. Highest 13.8 m, which is the top of the colour scale: a few irregular mounds near the Geerhoek (51.0465, 4.3784), up to 6 m above the flat land around them. **What they are is not known**; no source found. 99.9% of Blaasveld lies below about 8 m.
