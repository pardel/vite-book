const names: Record<string, string> = {
  LKQ: 'Larkspur Quay',
  SMH: 'Saltmarsh Halt',
  GWC: 'Gullwing Cove',
  FHV: 'Fernhaven',
  ULK: 'Upper Larkspur',
  BBJ: 'Brackenbridge Junction',
}

export function stationName(code: string): string {
  return names[code] ?? code
}
