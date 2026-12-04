export interface Departure {
  at: string
  to: string
  /** Minutes late, if the train is late. */
  late?: number
}

/** Read the departures out over the station's speakers. */
export function announce(departures: Departure[], speak: (text: string) => void): void {
  for (const d of departures) {
    speak(`The ${d.at} to ${d.to} departs from platform one.`)
    if (d.late) speak(`We are sorry for the delay to the ${d.at} to ${d.to}.`)
  }
}
