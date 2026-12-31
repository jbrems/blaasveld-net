import { cacheLife } from 'next/cache'
import { getFlightCourse, getRaceRoute, listGames } from '@/domains/games/application'
import { inMemoryGameRepository } from '@/domains/games/infrastructure/in-memory-game-repository'

/**
 * Every game.
 */
export async function fetchGames() {
  'use cache'
  cacheLife('max')
  return listGames(inMemoryGameRepository)
}

/**
 * The rings of the crop duster game.
 */
export async function fetchFlightCourse() {
  'use cache'
  cacheLife('max')
  return getFlightCourse(inMemoryGameRepository)
}

/**
 * The route of the street race.
 */
export async function fetchRaceRoute() {
  'use cache'
  cacheLife('max')
  return getRaceRoute(inMemoryGameRepository)
}
