import type { Plugin } from 'vite'
import { csvTimetables } from './csv.ts'
import { feedStub } from './feed-stub.ts'
import { fullTimetable } from './full-timetable.ts'
import { settings } from './settings.ts'
import { stationList } from './stations.ts'

export interface NorthernHeightsOptions {
  /** A folder of <CODE>.json files, for the dev server's stand-in feed. */
  fixtures: string
}

/** Everything the timetable site needs from Vite, in one call. */
export function northern-heights(options: NorthernHeightsOptions): Plugin[] {
  return [csvTimetables(), stationList(), settings(), fullTimetable(), feedStub(options.fixtures)]
}
