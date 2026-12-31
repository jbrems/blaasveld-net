'use client'

import dynamic from 'next/dynamic'
import { COPY } from '@/ui/copy'
import { GamePlaceholder } from '../shared/game-frame'

/**
 * Three.js needs the browser, so the game is only drawn on the client.
 */
export const StreetRaceGame = dynamic(() => import('./race-game').then(module => module.RaceGame), {
  ssr: false,
  loading: () => <GamePlaceholder loadingText={COPY.games.streetRace.loading} />,
})
