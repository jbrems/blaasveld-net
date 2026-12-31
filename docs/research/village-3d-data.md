# Open data for the 3D model of the village

Source: Digitaal Vlaanderen, consulted on 2026-12-28. Terms: <https://www.vlaanderen.be/digitaal-vlaanderen/onze-oplossingen/geografische-webdiensten/gebruiksrecht-en-privacyverklaring-geografische-webdiensten>

| Data | Service | Layer |
| --- | --- | --- |
| Building outlines, roads (areas and lines), water, railway, bridges | <https://geo.api.vlaanderen.be/GRB/wfs> | `GRB:GBG`, `GRB:WBN`, `GRB:Wegsegment`, `GRB:KNW`, `GRB:WTZ`, `GRB:SBN` |
| Surface and ground heights, 1 m (Digitaal Hoogtemodel Vlaanderen II) | <https://geo.api.vlaanderen.be/DHMV/wcs> | `DHMVII_DSM_1m`, `DHMVII_DTM_1m` |
| Most recent winter orthophoto | <https://geo.api.vlaanderen.be/OMWRGBMRVL/wms> | `Ortho` |

## Sint-Amanduskerk, as measured

Heights above the ground, read from the 1 m grid, so accurate to about half a metre and a metre for narrow parts such as the spire.

- GRB building 833874, about 42 m long and 20 m wide, pointing 1.6° north of due east.
- Tower: about 5.4 m wide, spire starting at 25 m, highest measured point 39 m.
- Nave: ridge 18 m, eaves 13 m. Transept: ridge 18 m. Aisles: 7 to 8 m.
- Choir: ridge 15 m, eaves 9 m. Low annexes beside the choir: 4 m.

## Bridges over the canal, as measured

- Vredesbrug: lift bridge of about 47 m high (LiDAR), with towers 45 m apart. Photos supplied by the site owner show its shape: straight legs along the canal, land legs that lean out up to a shoulder at about 35 m and then back in, an arched girder between the towers that is hinged in the middle, cable wheels on top, curved girders along the roadway, and a machine room of 14 m high on the Blaasveld side (its side and height follow from the LiDAR). Structurae gives a length of 41.4 m and a width of 13.5 m: <https://structurae.net/structures/vredesbrug>
- Railway bridge (line 54): swing bridge, track about 4.6 m above the land beside it. The LiDAR and orthophoto give a steel truss of about 55 m long and 5 to 6 m high; a photo supplied by the site owner shows the green curved girders with a heavy frame above the round pier, the wooden fenders around it and the flat span over the road on the Willebroek bank.
- Railway embankment: about 5 m high near the canal, sloping down to ground level at the crossing with the Mechelsesteenweg, with openings for the roads underneath.

## Accuracy of the model

Compared cell by cell with the measured heights, the roofs of the model are off by 11 cm (median); 80% is within half a metre and 95% within 2.2 m (chimneys, trees over roofs, small roof shapes). 958 of the 5495 buildings have a guessed height. Nearly all of them entered the GRB in 2014 or later, so after the height measurements.

## Unpaved roads

The GRB outlines of the roadway do not say what it is made of. Along the route of the street race, OpenStreetMap (read in December 2026) marks the lanes from the Kasteelstraat to the north-east as tracks with surface `unpaved` or `ground` (ways 154830057, 125132783 and 122020067). The path from there to the Fonteinstraat (way 284624279) has no surface in OpenStreetMap, but is a dirt track between trees on the orthophoto. The end of the Molendreef (way 283793593) is a track without a surface too; the orthophoto shows a paved lane in front of the houses with a dirt one beside it, so the game treats it as paved.

## Terrain

The ground around the church lies between 2 and 8 m above sea level (within 300 m).
