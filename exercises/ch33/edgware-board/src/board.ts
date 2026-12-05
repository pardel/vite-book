export interface Departure {
  /** Scheduled time, as the feed sends it: "9:05", "14:30". */
  time: string
  to: string
  platform: number
  /** Minutes late, if the train is late. */
  late?: number
  cancelled?: boolean
}

/** Departures in the order they leave, earliest first. */
export function sortDepartures(departures: Departure[]): Departure[] {
  return [...departures].sort((a, b) => a.time.localeCompare(b.time))
}

/** What the board's status column says. */
export function statusOf(departure: Departure): string {
  if (departure.cancelled) return 'Cancelled'
  if (departure.late && departure.late > 0) return `Delayed ${departure.late}'`
  return 'On time'
}

/** The next few departures, for the board. */
export function nextDepartures(departures: Departure[], count = 8): Departure[] {
  return sortDepartures(departures).slice(0, count)
}
