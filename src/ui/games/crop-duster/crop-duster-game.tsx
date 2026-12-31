'use client'

import dynamic from 'next/dynamic'
import { COPY } from '@/ui/copy'
import { GamePlaceholder } from '../shared/game-frame'

/**
 * Three.js needs the browser, so the game is only drawn on the client.
 */
export const CropDusterGame = dynamic(() => import('./flight-game').then(module => module.FlightGame), {
  ssr: false,
  loading: () => <GamePlaceholder loadingText={COPY.games.cropDuster.loading} />,
})
