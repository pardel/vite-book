// The fares printed on the posters at each station, in pence. Used when
// the ticketing site cannot be reached.
export interface Fare {
  to: string
  price: number
}

export const PRINTED_FARES: Record<string, Fare[]> = {
  CRE: [
    { to: 'FPK', price: 264 },
    { to: 'APL', price: 318 },
  ],
  SGR: [
    { to: 'FPK', price: 192 },
    { to: 'APL', price: 390 },
  ],
}
