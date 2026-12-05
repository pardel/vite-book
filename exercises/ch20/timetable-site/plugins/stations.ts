import { readdirSync } from 'node:fs'
import { join } from 'node:path'
import type { Plugin } from 'vite'

const ID = 'virtual:stations'

/**
 * `import { stations } from 'virtual:stations'` gives the code of every
 * station with a timetable in src/timetables, in alphabetical order.
 */
export function stationList(): Plugin {
  let folder = ''
  return {
    name: 'northern-heights:stations',
    configResolved(config) {
      folder = join(config.root, 'src/timetables')
    },
    resolveId: {
      filter: { id: /^virtual:stations$/ },
      handler: () => '\0' + ID,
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
