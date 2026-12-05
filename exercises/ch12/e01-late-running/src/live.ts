// The signalling feed: how late each service is running. The real feed
// is a request to the signal box. Here it is a table and a short wait, so
// that these functions behave as the real ones do: they return promises.

export class CancelledError extends Error {
  override name = 'CancelledError'
}

const FEED: Record<string, { due: string; expected: string | null }> = {
  '07:15 FPK': { due: '07:15', expected: '07:22' },
  '08:45 FPK': { due: '08:45', expected: '08:43' },
  '10:15 FPK': { due: '10:15', expected: '10:15' },
  '11:45 FPK': { due: '11:45', expected: null },
}

/**
 * How late a service is running, in whole minutes.
 *
 * - An early train is on time: never less than 0.
 * - Rejects with a RangeError for a service the feed does not know.
 * - Rejects with a CancelledError for a cancelled service.
 */
export async function minutesLate(service: string): Promise<number> {
  await pause(10)
  const entry = FEED[service]
  if (!entry) throw new RangeError(`No such service: ${service}`)
  if (entry.expected === null) throw new CancelledError(`${service} is cancelled`)
  return Math.max(0, toMinutes(entry.expected) - toMinutes(entry.due))
}

function pause(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

function toMinutes(time: string): number {
  const [hours, minutes] = time.split(':').map(Number)
  return hours * 60 + minutes
}
