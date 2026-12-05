// Fares on the Northern Heights Line. Mileposts are measured from Finsbury Park.
export const MILEPOSTS: Record<string, number> = {
  FPK: 0, // Finsbury Park
  SGR: 3.5, // Stroud Green
  CRE: 7.25, // Crouch End
  HGT: 11, // Highgate
  MSH: 14.5, // Muswell Hill
  APL: 17.75, // Alexandra Palace
}

export interface FareOptions {
  child?: boolean
}

/**
 * The single fare between two stations, in pence.
 *
 * - 120p, plus 18p for every mile, or part of a mile, travelled.
 * - The same in either direction.
 * - Children pay half, rounded down to the nearest 10p.
 * - No fare is less than 150p, children's included.
 * - An unknown station code is a RangeError.
 */
export function singleFare(from: string, to: string, options: FareOptions = {}): number {
  const a = MILEPOSTS[from]
  const b = MILEPOSTS[to]
  if (a === undefined) throw new RangeError(`Unknown station: ${from}`)
  if (b === undefined) throw new RangeError(`Unknown station: ${to}`)

  const miles = Math.ceil(Math.abs(b - a))
  let fare = 120 + 18 * miles
  if (options.child) fare = Math.floor(fare / 2 / 10) * 10
  return Math.max(fare, 150)
}
