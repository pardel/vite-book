/** The station this page is for. */
export const HOME = 'LKQ'

/** Where the live feed publishes a station's departures. */
export function departuresUrl(station: string = HOME): string {
  return `https://feed.larkspur.example/departures/${station}`
}
