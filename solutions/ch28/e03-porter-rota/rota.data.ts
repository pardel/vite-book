import { readFileSync } from 'node:fs'

export interface Day {
  day: string
  guard: string
  booking: string
  platform: string[]
}

export declare const data: Day[]

// Reads the rota, one JSON file a day, in file-name order.
export default {
  // The files the data comes from. VitePress passes their paths to load(),
  // and loads the data again whenever one is changed, added or removed.
  watch: ['./rota/*.json'],
  load(watchedFiles: string[]): Day[] {
    return watchedFiles.sort().map((file) => JSON.parse(readFileSync(file, 'utf8')))
  },
}
