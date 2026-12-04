import { zoneOf } from './zones'

export type Railcard = 'senior' | 'young-person' | 'two-together'

export interface Passenger {
  age: number
  railcard?: Railcard
}

/** What each railcard takes off an adult fare. */
const DISCOUNT: Record<Railcard, number> = {
  senior: 1 / 3,
  'young-person': 1 / 3,
  'two-together': 1 / 3,
}

/**
 * The price of a single, in pence: 180 for one zone, and 90 for each zone
 * crossed. Children under 16 pay half. A railcard takes a third off an
 * adult fare; a child's fare is not reduced further.
 */
export function priceFor(from: string, to: string, passenger: Passenger = { age: 30 }): number {
  const adult = 180 + 90 * Math.abs(zoneOf(from) - zoneOf(to))
  if (passenger.age <= 16) return Math.round(adult / 2)
  if (passenger.railcard) return Math.round(adult * (1 - DISCOUNT[passenger.railcard]))
  return adult
}
