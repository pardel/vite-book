// The railway's three-letter station codes.
export const stations = {
  FPK: 'Finsbury Park',
  SGR: 'Stroud Green',
  CRE: 'Crouch End',
  HGT: 'Highgate',
  MSH: 'Muswell Hill',
  APL: 'Alexandra Palace',
} as const

export type StationCode = keyof typeof stations

export function stationName(code: StationCode): string {
  return stations[code]
}
