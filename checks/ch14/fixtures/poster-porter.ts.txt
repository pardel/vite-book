export interface Departure {
  /** As the summer feed sends it: "7:15", "10:15". */
  time: string
  destination: string
}

/** Departures in the order they leave. */
export function byTime(departures: Departure[]): Departure[] {
  return [...departures].sort((a, b) => a.time.localeCompare(b.time))
}

/** The summer poster for one station: one line per departure, in time order. */
export function printPoster(station: string, departures: Departure[]): string {
  const lines = [`Summer departures from ${station}`, '']
  for (const d of byTime(departures)) {
    lines.push(`${d.time.padStart(5)}  ${d.destination}`)
  }
  return lines.join('\n')
}
