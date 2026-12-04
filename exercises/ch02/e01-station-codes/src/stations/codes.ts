// The railway's three-letter station codes.
export const stations = {
  LKQ: 'Larkspur Quay',
  SMH: 'Saltmarsh Halt',
  GWC: 'Gullwing Cove',
  FHV: 'Fernhaven',
  ULK: 'Upper Larkspur',
  BBJ: 'Brackenbridge Junction',
} as const

export type StationCode = keyof typeof stations

export function stationName(code: StationCode): string {
  return stations[code]
}
