import type { Plugin } from 'vite'

const NAMES: Record<string, string> = {
  FPK: 'Finsbury Park',
  SGR: 'Stroud Green',
  CRE: 'Crouch End',
  HGT: 'Highgate',
  MSH: 'Muswell Hill',
  APL: 'Alexandra Palace',
}

/** Timetables are written with station codes. Passengers read names. */
export function stationNames(): Plugin {
  return {
    name: 'northern-heights:station-names',
    transform(code) {
      for (const [short, name] of Object.entries(NAMES)) {
        code = code.replaceAll(short, name)
      }
      return code
    },
  }
}
