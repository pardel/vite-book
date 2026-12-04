import type { Departure } from './board'

/** Today's departures from Fernhaven, from the railway's live feed. */
export async function fetchDepartures(): Promise<Departure[]> {
  const response = await fetch(import.meta.env.VITE_FEED_URL, {
    headers: { Authorization: `Bearer ${import.meta.env.VITE_FEED_KEY}` },
  })
  if (!response.ok) throw new Error(`The feed answered ${response.status}`)
  return response.json()
}
