export interface Departure {
  time: string
  to: string
  platform: string
}

/** The departures from one platform, for the screen at the end of it. */
export function fromPlatform(departures: Departure[], platform: string): Departure[] {
  return departures.filter((departure) => departure.platform === platform)
}
