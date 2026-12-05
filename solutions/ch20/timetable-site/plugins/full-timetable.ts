import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import type { Plugin } from 'vite'
import { parseCsv } from './parse-csv.ts'

/**
 * The whole line's timetable as one JSON file, for the station screens and
 * the events office at Alexandra Palace. They fetch it from a fixed address, so it keeps its
 * name from one edition to the next: /timetable.json.
 *
 * Not in assets/: the station server caches everything there for a year,
 * because Vite puts a hash in those names. This one has no hash.
 */
export function fullTimetable(): Plugin {
  let folder = ''
  return {
    name: 'northern-heights:full-timetable',
    apply: 'build',
    configResolved(config) {
      folder = join(config.root, 'src/timetables')
    },
    generateBundle() {
      const timetable = Object.fromEntries(
        readdirSync(folder)
          .filter((file) => file.endsWith('.csv'))
          .sort()
          .map((file) => [file.slice(0, -'.csv'.length), parseCsv(readFileSync(join(folder, file), 'utf8'))]),
      )
      this.emitFile({ type: 'asset', fileName: 'timetable.json', source: JSON.stringify(timetable, null, 2) })
    },
  }
}
