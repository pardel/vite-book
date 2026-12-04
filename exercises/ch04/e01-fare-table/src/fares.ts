export interface Fare {
  to: string
  adult: number
  child: number
}

// Single fares from Larkspur Quay, in pounds.
export const fares: Fare[] = [
  { to: 'Saltmarsh Halt', adult: 3.2, child: 1.6 },
  { to: 'Gullwing Cove', adult: 4.8, child: 2.4 },
  { to: 'Fernhaven', adult: 6.5, child: 3.25 },
  { to: 'Upper Larkspur', adult: 8.0, child: 4.0 },
  { to: 'Brackenbridge Junction', adult: 9.5, child: 4.75 },
]
