import type { GameRepository } from '../domain'
import { FLIGHT_COURSE } from './flight-course.data'
import { GAMES } from './games.data'
import { RACE_ROUTE } from './race-route.data'

/**
 * Serves the games that ship with the site.
 */
export const inMemoryGameRepository: GameRepository = {
  findAll: async () => GAMES,
  getFlightCourse: async () => FLIGHT_COURSE,
  getRaceRoute: async () => RACE_ROUTE,
}
