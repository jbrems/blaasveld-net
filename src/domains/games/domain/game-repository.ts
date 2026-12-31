import type { FlightCourse } from './flight-course'
import type { Game } from './game'
import type { RaceRoute } from './race-route'

/**
 * Port for the collection of games.
 */
export interface GameRepository {
  findAll(): Promise<readonly Game[]>
  getFlightCourse(): Promise<FlightCourse>
  getRaceRoute(): Promise<RaceRoute>
}
