import { type Fare, PRINTED_FARES } from './printed-fares'

const API = 'https://tickets.northern-heights.example/api'

/**
 * Today's fares from a station: from the ticketing site, or the printed
 * fares if the site cannot be reached or answers with an error.
 */
export async function faresFrom(station: string): Promise<Fare[]> {
  try {
    const response = await fetch(`${API}/fares?from=${station}`)
    if (!response.ok) throw new Error(`Ticketing site: ${response.status}`)
    return (await response.json()) as Fare[]
  } catch {
    return PRINTED_FARES[station] ?? []
  }
}
