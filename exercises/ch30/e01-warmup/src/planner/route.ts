import { STATIONS } from './stations'

/** The quickest way between two stations on a line with one track. */
export function fastest(from: string, to: string): string {
  const a = STATIONS.findIndex((s) => s.code === from)
  const b = STATIONS.findIndex((s) => s.code === to)
  return `${Math.abs(a - b) * 9} minutes, ${Math.abs(a - b)} stops`
}
