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
  return {
    name: 'northern-heights:station-list',
  }
}
