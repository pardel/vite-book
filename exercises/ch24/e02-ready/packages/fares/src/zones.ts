const ZONES: Record<string, number> = { FPK: 1, APL: 1, SGR: 2, CRE: 3, HGT: 3 }

/** The fare zone a station is in. */
export function zoneOf(code: string): number {
  const zone = ZONES[code]
  if (zone === undefined) throw new Error(`No station ${code}`)
  return zone
}
