// The fares printed on the posters at each station, in pence. Used when
// the ticketing site cannot be reached.
export interface Fare {
  to: string
  price: number
}

export const PRINTED_FARES: Record<string, Fare[]> = {
  GWC: [
    { to: 'LKQ', price: 264 },
    { to: 'BBJ', price: 318 },
  ],
  SMH: [
    { to: 'LKQ', price: 192 },
    { to: 'BBJ', price: 390 },
  ],
}
