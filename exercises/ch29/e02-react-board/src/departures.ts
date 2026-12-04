export interface Departure {
  time: string
  to: string
  platform: number
}

export const DEPARTURES: Departure[] = [
  { time: '10:15', to: 'Gullwing Cove', platform: 2 },
  { time: '07:15', to: 'Brackenbridge Junction', platform: 2 },
  { time: '14:30', to: 'Fernhaven', platform: 1 },
  { time: '08:45', to: 'Saltmarsh Halt', platform: 1 },
  { time: '11:45', to: 'Brackenbridge Junction', platform: 2 },
  { time: '16:05', to: 'Upper Larkspur', platform: 3 },
]
