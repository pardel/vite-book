import type { Plugin } from 'vite'

const NAMES: Record<string, string> = {
  LKQ: 'Larkspur Quay',
  SMH: 'Saltmarsh Halt',
  GWC: 'Gullwing Cove',
  FHV: 'Fernhaven',
  ULK: 'Upper Larkspur',
  BBJ: 'Brackenbridge Junction',
}

/** Timetables are written with station codes. Passengers read names. */
export function stationNames(): Plugin {
  return {
    name: 'larkspur:station-names',
    // Only the timetables are written in codes. Everything else keeps them.
    transform: {
      filter: { id: /\.csv$/ },
      handler(code) {
        for (const [short, name] of Object.entries(NAMES)) {
          code = code.replaceAll(short, name)
        }
        return code
      },
    },
  }
}
