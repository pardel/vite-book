import { readdirSync } from 'node:fs'
import { join } from 'node:path'
import type { Plugin } from 'vite'

/**
 * A module that does not exist on disk:
 *
 *   import { stations } from 'virtual:stations'
 *
 * `stations` is the code of every station with a timetable in
 * src/timetables (FPK.csv gives 'FPK'), in alphabetical order. Adding a
 * timetable adds a station, with no list to keep up to date by hand.
 */
export function stationList(root: string): Plugin {
  const folder = join(root, 'src/timetables')
  const id = 'virtual:stations'
  // The \0 tells other plugins this is not a file, so they leave it alone.
  const resolved = '\0' + id
  return {
    name: 'northern-heights:station-list',
    resolveId(source) {
      if (source === id) return resolved
    },
    load(loadId) {
      if (loadId !== resolved) return
      const stations = readdirSync(folder)
        .filter((file) => file.endsWith('.csv'))
        .map((file) => file.slice(0, -'.csv'.length))
        .sort()
      return `export const stations = ${JSON.stringify(stations)}`
    },
  }
}
