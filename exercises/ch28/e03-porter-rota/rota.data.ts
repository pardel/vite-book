import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'

export interface Day {
  day: string
  guard: string
  booking: string
  platform: string[]
}

export declare const data: Day[]

// Reads the rota, one JSON file a day, in file-name order.
export default {
  load(): Day[] {
    const folder = join(import.meta.dirname, 'rota')
    return readdirSync(folder)
      .filter((file) => file.endsWith('.json'))
      .sort()
      .map((file) => JSON.parse(readFileSync(join(folder, file), 'utf8')))
  },
}
