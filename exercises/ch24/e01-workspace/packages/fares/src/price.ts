import { zoneOf } from './zones'

/** The price of a single, in pence: 180 for one zone, and 90 for each zone crossed. */
export function priceFor(from: string, to: string): number {
  return 180 + 90 * Math.abs(zoneOf(from) - zoneOf(to))
}
