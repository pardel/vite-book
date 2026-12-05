export type Ticket = 'single' | 'return' | 'rover'

const PENCE_PER_STOP = 70

/** The fare in pence for a journey of a number of stops. */
export function fare(stops: number, ticket: Ticket, railcard = false): number {
  const single = Math.max(150, stops * PENCE_PER_STOP)
  const price = ticket === 'single' ? single : ticket === 'return' ? single * 1.8 : 1200
  return Math.round(railcard ? price * (2 / 3) : price)
}
