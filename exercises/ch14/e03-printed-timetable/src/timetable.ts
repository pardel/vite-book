export interface Departure {
  time: string
  destination: string
  platform: number
}

/**
 * The timetable printed for the poster case at each station.
 *
 * - The station name in capitals, then a line of "=" as long as the name.
 * - One line per departure: the time, the destination padded to 24
 *   characters, then "Platform N".
 * - A blank line, then "Times are subject to change."
 * - With no departures, "No departures" in place of the list.
 */
export function printTimetable(station: string, departures: Departure[]): string {
  const title = station.toUpperCase()
  const lines = [title, '='.repeat(title.length)]
  if (departures.length === 0) {
    lines.push('No departures')
  } else {
    for (const d of departures) {
      lines.push(`${d.time}  ${d.destination.padEnd(24)}Platform ${d.platform}`)
    }
  }
  lines.push('', 'Times are subject to change.')
  return lines.join('\n')
}
