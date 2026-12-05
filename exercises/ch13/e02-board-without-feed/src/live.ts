// The signalling feed, for real this time: a request to the signal box.
// Tests cannot reach it, and should not try.

export class CancelledError extends Error {
  override name = 'CancelledError'
}

const FEED = 'https://signals.northern-heights.example/api/lateness'

/**
 * How late a service is running, in whole minutes. Rejects with a
 * RangeError for an unknown service, and a CancelledError for a cancelled one.
 */
export async function minutesLate(service: string): Promise<number> {
  const response = await fetch(`${FEED}?service=${encodeURIComponent(service)}`)
  if (response.status === 404) throw new RangeError(`No such service: ${service}`)
  const body = (await response.json()) as { minutes: number | null }
  if (body.minutes === null) throw new CancelledError(`${service} is cancelled`)
  return Math.max(0, body.minutes)
}
