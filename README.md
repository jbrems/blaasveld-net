# blaasveld.net

De geschiedenis van Blaasveld (Willebroek): historische kaarten, een tijdlijn, verhalen, weetjes en quizzen.

Built with Next.js 16.5 (App Router, Turbopack, Cache Components with `use cache`, Partial Prefetching, React Compiler, typed routes), React 19.3, Tailwind CSS 4, Leaflet and Three.js. There are no server actions: all data is read on the server through cached queries, and interactivity lives in small client components.

## Getting started

```bash
npm install
npm run dev        # http://localhost:3000
npm run lint       # eslint (formatting comes from eslint-config-jbrems)
npm run lint:fix   # let eslint fix the formatting
npm run typecheck  # route types + tsc
npm run build
```

Prettier is deliberately not used. Formatting is enforced by `eslint-config-jbrems`, layered on top of `eslint-config-next`.

## Pages

| URL | Content |
| --- | --- |
| `/` | Home |
| `/tijdlijn` | Timeline, one chronological line, with a coat of arms or an old picture (from Wikimedia Commons) where that tells an event better, and otherwise a mini map wherever the place is known |
| `/kaarten`, `/kaarten/[kaart]` | Oude kaarten, the map explorer: four historical surveys, the elevation map and today's map, with pins for the bridge, the church, the castles and the chapels, and for the towns of Dendermonde and Mechelen |
| `/verhalen`, `/verhalen/[verhaal]` | Stories |
| `/weetjes` | Fun facts |
| `/kaart` | Kaart: one map of Groot Blaasveld with the explained streets in gold and the notable places, buildings, monuments and sports grounds as dots. Picking one shows its story and where its name comes from; `?straat=<id>` or `?plek=<id>` opens on a street or place. `/straatnamen` and `/plaatsnamen` redirect here |
| `/dorp-in-3d` | Trial version, not linked or indexed yet: Groot Blaasveld as a 3D model to fly through like a spaceship: the camera moves in the direction it looks, the mouse cursor (faster further from the middle, also when hanging still) or dragging turns the nose, W and S (Z and S on a Belgian keyboard) fly forward and back, and A and D (Q and D) or the left and right arrows fly sideways, for as long as they are held and slower close to the ground. The page fetches the model itself from `/dorp-in-3d/model.json`, a prerendered route handler, because it is about 2.5 MB (0.8 MB compressed) |
| `/wie-is-wie`, `/wie-is-wie/[persoon]` | The people after whom streets are named, each with their story, their streets and every page that mentions them. Their names link to these pages throughout the site |
| `/quiz/straten` | Street quiz: find each street of Blaasveld or Groot Blaasveld on an unlabelled map. A tap only selects a street; the answer counts once it is confirmed, so panning and zooming never answer by accident. On a phone the game fills the screen |
| `/quiz/resultaat/[quiz]/[score]` | A shared quiz score, e.g. `/quiz/resultaat/geschiedenis/25-op-33`. Its picture (`…/afbeelding.png`, drawn by `next/og`) with a pen drawing of the church for the history quiz and the official outline of Blaasveld for the street quiz, is what WhatsApp and Facebook show as preview, and what the quiz lets you copy. The headline letters in it come from `node scripts/outline-headline-font.mjs` |
| `/quiz/geschiedenis` | History quiz: every multiple choice question in random order, each explained with its sources after the answer. The questions live in `src/domains/quiz/infrastructure/history-questions.data.ts` |
| `/spellen` | Landing page of the games and the quizzes. `/quiz` redirects here |
| `/spellen/sproeivliegtuig` | Crop duster game: fly a cartoon biplane through 38 rings, over the 3D model of the village. Arrows or WASD (ZQSD) steer, pulling up in a turn makes it sharper, the space bar or Shift brakes, P pauses, R restarts and C switches the camera; a game controller works too. On a touch screen there is a stick under the left thumb and a brake on the right, and the game fills the screen. Options on the start and pause screens set whether up and down are inverted (the default), whether the plane levels its wings and nose by itself (off by default: it flies freely, with loopings and barrel rolls) and whether satellite photos cover the ground (off by default). The best time is kept in local storage |
| `/spellen/ronde-van-blaasveld` | Street race: 8 km against the clock in a cartoon car through the streets of the 3D model, from the church past the Vredesbrug and back in a wide loop. The checkpoints are half balls with an arrow to the next one; they have to be driven through in order. Arrows or WASD (ZQSD) drive, the space bar or Shift pulls the handbrake to drift, P pauses, R restarts and C switches the camera; a game controller works too. On a touch screen the car accelerates by itself, with a stick to steer, a handbrake and a brake. Satellite photos are an option here as well. The best time is kept in local storage |

## Architecture

The code follows domain-driven design. Each bounded context has the same three layers:

```
src/
├── domains/
│   ├── shared/             Shared kernel: Year, YearRange, Era, Place, Slug, Coordinates
│   │                       + the gazetteer: the single source of coordinates
│   ├── timeline/           Historical events (with an optional place) in chronological order
│   ├── cartography/        Maps (reconstructions, surveys, today), which map covers a year
│   ├── storytelling/       Stories, reading time, chronological neighbours
│   ├── trivia/             Fun facts and categories
│   ├── quiz/               Quizzes, the street map and street quiz scoring, the history questions
│   ├── games/              Games, the course of rings of the crop duster game and the route of the street race
│   ├── village-model/      The 3D model of Groot Blaasveld
│   ├── street-names/       Why streets are called what they are called
│   └── people/             The people behind the street names, and finding their names in texts
│       ├── domain/          Entities, value objects, domain logic and repository ports
│       ├── application/     Use cases that orchestrate the domain through the ports
│       └── infrastructure/  In-memory repositories and the curated data
├── composition/            Composition root: wires repositories into use cases and
│                           caches the results with 'use cache' + cacheLife
├── ui/                     Presentation components by feature, plus copy.ts (all interface
│                           texts) and format.ts (Dutch year formatting)
└── app/                    Next.js routes (thin: fetch through composition, render ui)
```

ESLint guards the boundaries:

- `domain` may not import `application`, `infrastructure`, Next.js or React.
- `application` may not import `infrastructure`, Next.js or React.
- `app` and `ui` may not import `infrastructure`; they read data through `@/composition`.

## Street data

The streets, the boundary and the background features (water, paths, railway) of the street quiz come from OpenStreetMap (© OpenStreetMap contributors, ODbL) and are stored in `src/domains/quiz/infrastructure/street-map.data.ts`. To refresh them, run:

```bash
node scripts/fetch-streets.mjs
```

The script downloads the Blaasveld boundary relation and everything around it from the Overpass API. It builds two quiz areas: Blaasveld itself, and Groot Blaasveld, which reaches the canal in the west, Koning Boudewijnlaan in the south, Beukenhofstraat and Schotelveldstraat in the east and Heindonksesteenweg and Victor Dumonlaan in the north (its sides are defined in the script and follow those roads and waterways). For each area it clips the streets to the boundary, drops border stubs, merges spelling variants, keeps the whole outline of streets that continue beyond the boundary, and simplifies the lines. The land around each area is shown dimmed behind the boundary. Answers are cached for a day in the system's temp folder, so a failed run can be repeated without downloading everything again.

Public Overpass servers are shared and rate limited, so run it only when the data needs a refresh. To use another server, set `OVERPASS_URL`, e.g. `OVERPASS_URL=https://maps.mail.ru/osm/tools/overpass/api/interpreter`.

To move the content to a CMS or database later, write a new repository that implements the port (for example `StoryRepository`) and swap it in `src/composition`.

## 3D model

The buildings, roads, water and trees of `/dorp-in-3d` are generated into `src/domains/village-model/infrastructure/village-model.data.ts` by:

```bash
node scripts/fetch-village-model.mjs
```

The script downloads open data from Digitaal Vlaanderen: outlines from the GRB, heights from the LiDAR height model (1 m) and roof colours from the orthophoto. The edge of the model is the boundary of Groot Blaasveld from the street quiz, widened with an outline around Hazewinkel (`HAZEWINKEL` in the script) so that the whole rowing lake is in it, and one around the canal (`CANAL`) for its full width. Drives, foot and cycle paths and tracks, which the GRB only has as lines, are widened into strips, and the few that are missing are taken from OpenStreetMap. No tree stands within two metres of a road, path or railway. The jetties of the rowing course are traced from the orthophoto in `src/ui/village-model/hazewinkel.ts`. The script divides every building into flat and sloping roof parts by cutting its outline where that fits the measured heights best (`scripts/village-model/fit-roof.mjs`). Buildings that are newer than the measurements, or hidden under a tree, get a standard height and are marked `estimated`. Downloads are kept in the system's temp folder; empty `blaasveld-village-model-cache` there to get fresh data. Modelled by hand in `src/ui/village-model/` are the church (`church.ts`), the Vredesbrug (`vredesbrug.ts`) and the railway bridge with its embankment (`railway.ts`). The rest of the ground is drawn level.

## Crop duster game

The game in `src/ui/games/crop-duster/` reuses the 3D model. Its ground is the winter orthophoto of Digitaal Vlaanderen, in squares around the same middle: the village at 1 m per pixel, its surroundings at 5 m and the land up to the horizon at 16 m. On a computer the village is replaced by a photo of 50 cm per pixel once the game runs; phones do not have the memory for that. Along the low parts of the course there are tiles of 25 cm per pixel, which are only loaded near the plane (`sharp-ground.ts`). From close by a texture of grass or asphalt is drawn over the photo (`ground-material.ts`). Players choose whether they see the photos. By default the ground is a drawn patchwork of fields, with the streets and water of the model, and the photos are not even downloaded. To refresh the pictures in `public/images/spellen/`, run:

```bash
node scripts/build-satellite-ground.mjs
```

The sharp tiles follow the rings, so run it again after moving them.

- The village is flat; from 3 km from its middle the land curves down (`landscape.ts`) and fades into the haze (`HAZE` in `village-world.ts`), which hides the end of the map.
- More than 650 m outside the edge of the model the plane is steered back, and from 1100 m the player has no say in it (`village-limits.ts`).
- Houses, the church and the bridges are solid, trees are not. After a crash the plane continues from the last ring it flew through. The ground cannot be hit: the plane skims over it.
- The rings can be flown in any order. A 3D arrow points straight at the nearest one, also up or down, when there is none in the cone in front of the plane (`VIEW_CONE` in `guide.ts`).
- During the countdown the plane already picks up speed. The clock starts when the player takes over.
- The rings are listed in `src/domains/games/infrastructure/flight-course.data.ts`, in the order in which the autopilot of the start screen flies them. After moving them, raise the number in `BEST_TIME_KEY` (`flight-game.tsx`), because old best times no longer count. The low ones in the streets hang where the gap between the houses is widest.

What both games use is in `src/ui/games/shared/`: the world around the village, the sky, the ground, sounds, screens and controls.

## Street race

The game in `src/ui/games/street-race/` drives through the same model, without anything added to the roads but the checkpoints. A script finds the route over the roads of the model, past the places in `PASSES`, and puts a checkpoint at every corner, so that the arrow in one always points along the road to the next. It keeps the checkpoints clear of the buildings: between houses they are smaller, or a little further along:

```bash
node scripts/build-race-route.mjs
```

- To change the route, change `PASSES` in the script. Raise the number in `BEST_TIME_KEY` (`race-game.tsx`) afterwards, because old best times no longer count.
- The player can drive anywhere. Houses, the church and tree trunks are solid (`collisions.ts`), and beside the road the car is slow. The unpaved lanes are brown and dusty, but just as fast as the road. They are listed by hand in `DIRT_PLACES` in the script: check them after changing the route. A car that is stuck, in deep water or too far from the village continues from the last checkpoint.
- An arrow above the car points at the next checkpoint while that is out of sight (`isInView` in `street-race.ts`).
- The handbrake takes away the grip of the tyres, which returns in just under a second. A slide bends to where the car points; at low speed the car can turn right round, and at high speed it stays at an angle. All of this is set in `SLIDE` (`driving.ts`).
- The car is drawn in code, from slices of its body (`car-model.ts`, `loft.ts`).
- The car stands still at the start. The clock starts when the player presses forward, or pushes the stick away on a touch screen.

## Maps

The elevation map is a picture made from the Digitaal Hoogtemodel Vlaanderen II (© Digitaal Vlaanderen). To redraw it, run `node scripts/build-elevation-map.mjs`; it writes the picture, its bounds and its colour scale. It covers the area from Dendermonde to Mechelen (`ENLARGEMENT`, `WEST` and `EAST` in the script), and its bounds are the limit of every map in the map explorer.

- **Surveyed maps** come from the HISTCART service of Digitaal Vlaanderen (Fricx 1712, Ferraris 1777, Vandermaelen 1846–1854, Popp 1842–1879). Today's map is OpenStreetMap.
- **Reconstructions** cover the periods before 1712 and only illustrate the timeline, they are not among the Oude kaarten: *Het oerlandschap* (until 449), *De vroege middeleeuwen* (450–1124) and *De heerlijkheid Blaersvelt* (1125–1711). They are drawn for this site in real-world coordinates (`cartography/infrastructure/reconstructions.data.ts`) and rendered to SVG by a pure function (`ui/maps/reconstruction`), inline on the server for the mini maps. Castle, church and roads are placed where later maps show them; the rest is an approximation.
- Every map has a **coverage** period. A timeline event shows its place on the map that covers its year. Tile mini maps are assembled from tiles on the server, so they need no JavaScript.
- Positions marked as approximate are best estimates.

## Sources

Research notes, one file per source with a link to it, are kept in `docs/research/`, so sources don't have to be read again.

The historical content is based mainly on the exhibition panels "900 jaar Blaasveld" (Gemeente Willebroek, 2025), with thanks to Heemkring Vaertlinck, and on the archive inventories of the State Archives in Belgium.
