export interface Row {
  service: string
  destination: string
  /** "On time", "7 min late", or "Cancelled", as the board shows it. */
  status: string
}

/**
 * Makes the platform announcements for the board's rows, through `say`,
 * which speaks one announcement on the public address system.
 *
 * - Nothing is said about a train that is on time.
 * - A late train: "The 07:15 to Brackenbridge Junction is delayed by 7 minutes."
 *   (and "by 1 minute", not "1 minutes").
 * - A cancelled train: "We are sorry to announce that the 11:45 to
 *   Brackenbridge Junction has been cancelled."
 * - Each announcement is made once.
 */
export function announce(rows: Row[], say: (text: string) => void): void {
  for (const row of rows) {
    if (row.status === 'On time') continue
    if (row.status === 'Cancelled') {
      say(`We are sorry to announce that the ${row.service} to ${row.destination} has been cancelled.`)
      continue
    }
    const minutes = Number(row.status.match(/^(\d+) min late$/)?.[1])
    const unit = minutes === 1 ? 'minute' : 'minutes'
    say(`The ${row.service} to ${row.destination} is delayed by ${minutes} ${unit}.`)
  }
}
