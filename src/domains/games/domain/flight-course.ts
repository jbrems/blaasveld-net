/**
 * A ring in the sky to fly through, in metres from the Sint-Amanduskerk and above the ground.
 */
export interface FlightRing {
  readonly east: number
  readonly north: number
  readonly height: number
  readonly radius: number
}

/**
 * The rings of the crop duster game, in the order of a handy round. They can be flown in any order.
 */
export interface FlightCourse {
  readonly start: Omit<FlightRing, 'radius'>
  readonly rings: readonly FlightRing[]
}
