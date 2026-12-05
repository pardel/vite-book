export interface Journey {
  miles: number
  /** Travelling in the morning or evening peak. */
  peak: boolean
  child?: boolean
  railcard?: 'senior' | 'none'
  /** A return ticket, rather than a single. */
  return?: boolean
}

/**
 * The fares office's quote, in pence.
 *
 * - Distance must be more than 0 miles, or it is a RangeError.
 * - The adult single is 120 + 18 for each mile or part of a mile.
 * - Off-peak, the adult single is 20% less, rounded to the nearest penny.
 * - A child pays half, rounded down to 10p, and never less than 150.
 * - A senior railcard takes a third off, rounded down to the penny, but
 *   only off-peak.
 * - A return costs 1.8 singles, rounded up to 10p.
 */
export function quote(journey: Journey): number {
  if (!(journey.miles > 0)) {
    throw new RangeError(`A journey must be longer than 0 miles, not ${journey.miles}`)
  }
  let single = 120 + 18 * Math.ceil(journey.miles)
  if (!journey.peak) {
    single = Math.round(single * 0.8)
  }
  if (journey.child) {
    single = Math.max(150, Math.floor(single / 20) * 10)
  }
  if (journey.railcard === 'senior' && !journey.peak) {
    single = Math.floor((single * 2) / 3)
  }
  if (journey.return) {
    return Math.ceil((single * 1.8) / 10) * 10
  }
  return single
}
