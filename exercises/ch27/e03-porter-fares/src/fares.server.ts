// The fare table, for the station server. Server only: it reads the
// ticket office's files, and it holds the staff discount codes, which
// are never shown to the public.
import { readFileSync } from 'node:fs'

export interface Fare {
  single: number
  return: number
}

export const STAFF_CODES = ['LARK-STAFF-7731', 'LARK-VOLUNTEER-2208']

export function fareTable(): Record<string, Fare> {
  return JSON.parse(readFileSync('fares.json', 'utf8'))
}

export function priceFor(journey: string, kind: keyof Fare, code?: string): number {
  const fare = fareTable()[journey][kind]
  return code && STAFF_CODES.includes(code) ? 0 : fare
}
