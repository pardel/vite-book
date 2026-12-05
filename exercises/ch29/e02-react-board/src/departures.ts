export interface Departure {
  time: string
  to: string
  platform: number
}

export const DEPARTURES: Departure[] = [
  { time: '10:15', to: 'Crouch End', platform: 2 },
  { time: '07:15', to: 'Alexandra Palace', platform: 2 },
  { time: '14:30', to: 'Highgate', platform: 1 },
  { time: '08:45', to: 'Stroud Green', platform: 1 },
  { time: '11:45', to: 'Alexandra Palace', platform: 2 },
  { time: '16:05', to: 'Muswell Hill', platform: 3 },
]
