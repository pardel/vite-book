export interface Fare {
  to: string
  adult: number
  child: number
}

// Single fares from Finsbury Park, in pounds.
export const fares: Fare[] = [
  { to: 'Stroud Green', adult: 3.2, child: 1.6 },
  { to: 'Crouch End', adult: 4.8, child: 2.4 },
  { to: 'Highgate', adult: 6.5, child: 3.25 },
  { to: 'Muswell Hill', adult: 8.0, child: 4.0 },
  { to: 'Alexandra Palace', adult: 9.5, child: 4.75 },
]
