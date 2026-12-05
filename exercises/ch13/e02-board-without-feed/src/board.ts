import { CancelledError, minutesLate } from './live'

export interface Row {
  service: string
  status: string
}

/**
 * The departure board's rows, in the order given.
 *
 * - "On time" for a train 0 minutes late, "7 min late" otherwise.
 * - "Cancelled" for a cancelled train.
 * - Any other error from the feed is an error for the whole board.
 * - The feed is asked once for each service.
 */
export async function boardRows(services: string[]): Promise<Row[]> {
  return Promise.all(
    services.map(async (service) => {
      try {
        const late = await minutesLate(service)
        return { service, status: late === 0 ? 'On time' : `${late} min late` }
      } catch (error) {
        if (error instanceof CancelledError) return { service, status: 'Cancelled' }
        throw error
      }
    }),
  )
}
