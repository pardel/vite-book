const FEED = 'https://feed.northern-heights.example'

/** Asks the signalling feed how many minutes late a service is running. */
export async function minutesLate(service: string): Promise<number> {
  const response = await fetch(`${FEED}/services/${encodeURIComponent(service)}`)
  if (!response.ok) throw new Error(`The feed answered ${response.status} for ${service}`)
  const body = (await response.json()) as { late: number }
  return body.late
}
