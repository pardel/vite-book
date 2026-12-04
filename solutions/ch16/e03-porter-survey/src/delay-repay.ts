export type Delay = { kind: 'cancelled' } | { kind: 'late'; minutes: number }

/**
 * Delay Repay: what a passenger gets back when their train was late or
 * cancelled, in pence, from the price of their single ticket.
 *
 * - Less than 15 minutes late: nothing.
 * - 15 to 29 minutes late: a quarter of the fare.
 * - 30 to 59 minutes late: half the fare.
 * - 60 minutes late or more, or cancelled: the whole fare.
 *
 * Amounts are rounded down to the penny. A negative delay is a RangeError.
 */
export function delayRepay(fare: number, delay: Delay): number {
  if (delay.kind === 'cancelled') {
    return fare
  }
  const { minutes } = delay
  if (minutes < 0) {
    throw new RangeError(`A train cannot be ${minutes} minutes late`)
  }
  if (minutes >= 60) {
    return fare
  }
  if (minutes >= 30) {
    return Math.floor(fare / 2)
  }
  if (minutes >= 15) {
    return Math.floor(fare / 4)
  }
  return 0
}
