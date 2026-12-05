export interface Departure {
  time: string
  destination: string
  status: string
}

/**
 * How long the signalling feed takes to answer, in milliseconds. Usually
 * about 300. On a Monday morning, or on the build server, it can be much
 * longer.
 */
export const FEED_DELAY_MS = 300

/** A stand-in for the signalling feed, as the station's board sees it. */
export async function fetchDepartures(): Promise<Departure[]> {
  await new Promise((resolve) => setTimeout(resolve, FEED_DELAY_MS))
  return [
    { time: '07:15', destination: 'Brackenbridge Junction', status: 'On time' },
    { time: '07:46', destination: 'Larkspur Quay', status: '3 min late' },
    { time: '08:45', destination: 'Brackenbridge Junction', status: 'On time' },
  ]
}
