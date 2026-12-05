const ZONES: Record<string, number> = { LKQ: 1, BBJ: 1, SMH: 2, GWC: 3, FHV: 3 }

/** The fare zone a station is in. */
export function zoneOf(code: string): number {
  const zone = ZONES[code]
  if (zone === undefined) throw new Error(`No station ${code}`)
  return zone
}
