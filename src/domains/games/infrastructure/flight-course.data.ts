import type { FlightCourse, FlightRing } from '../domain'

/**
 * One round over Groot Blaasveld, that goes up and down all the time. The low rings in the streets hang where the gap
 * between the houses is widest, measured in the 3D model; the others follow the water and the big roads.
 */
export const FLIGHT_COURSE: FlightCourse = {
  // High above the canal, with room for the running start.
  start: { east: -558, north: 1260, height: 78 },
  rings: [
    // From here it is a dive to go under the Vredesbrug.
    ring(-583, 840, 72, 14),
    ring(-613.5, 396, 21, 12),
    // On along the canal.
    ring(-650, 60, 62, 13),
    ring(-720, -320, 18, 13),
    ring(-785, -640, 75, 14),
    ring(-765, -1080, 30, 14),
    // Koning Boudewijnlaan.
    ring(-590, -1430, 80, 15),
    ring(-220, -1590, 22, 13),
    ring(200, -1660, 68, 13),
    ring(640, -1720, 16, 12),
    ring(998, -1643, 60, 13),
    ring(1283, -1464, 20, 13),
    ring(1485, -1220, 75, 14),
    // Mechelsesteenweg, in turn between the houses and above the roofs.
    ring(1370, -1045, 45, 12),
    ring(1177, -1055, 15, 9),
    ring(842, -1069, 48, 11),
    ring(650, -1046, 14, 9),
    ring(414, -949, 45, 11),
    ring(219, -826, 14, 9),
    ring(53, -665, 42, 11),
    ring(-17, -384, 15, 8.5),
    ring(-20, -213, 40, 10),
    ring(-46, -9, 18, 9),
    ring(-229, 133, 50, 11),
    // North, to Hazewinkel.
    ring(-500, 370, 105, 15),
    ring(-400, 650, 60, 14),
    ring(-330, 1050, 100, 15),
    ring(-60, 1400, 35, 14),
    // Along the rowing course.
    ring(300, 1440, 85, 14),
    ring(650, 1290, 16, 13),
    ring(1050, 1120, 70, 13),
    ring(1450, 960, 15, 13),
    ring(1850, 800, 60, 14),
    // Back over the fields, to the church tower.
    ring(1980, 430, 110, 16),
    ring(1560, 240, 50, 15),
    ring(1050, 330, 120, 16),
    ring(560, 250, 60, 15),
    ring(-6, 0, 85, 15),
  ],
}

function ring(east: number, north: number, height: number, radius: number): FlightRing {
  return { east, north, height, radius }
}
