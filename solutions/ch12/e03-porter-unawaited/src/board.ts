import { CancelledError, minutesLate } from './live'

export interface Row {
  service: string
  status: string
}

/**
 * The departure board's rows, one per service: "On time", "7 min late",
 * or "Cancelled". A service the feed does not know is an error.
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
