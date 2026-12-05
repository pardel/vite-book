import { readdirSync } from 'node:fs'
import { join } from 'node:path'
import type { Plugin } from 'vite'

const ID = 'virtual:stations'
const RESOLVED = '\0' + ID

/** import { stations } from 'virtual:stations': every station with a timetable. */
export function stationList(root: string): Plugin {
  const folder = join(root, 'src/timetables')
  return {
    name: 'northern-heights:station-list',
    resolveId: {
      // For resolveId, the filter is matched against what was imported.
      filter: { id: /^virtual:stations$/ },
      handler() {
        return RESOLVED
      },
    },
    load: {
      filter: { id: /^\0virtual:stations$/ },
      handler() {
        const stations = readdirSync(folder)
          .filter((file) => file.endsWith('.csv'))
          .map((file) => file.slice(0, -'.csv'.length))
          .sort()
        return `export const stations = ${JSON.stringify(stations)}`
      },
    },
  }
}
