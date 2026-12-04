export interface Departure {
  time: string
  to: string
  platform: number
  calls: string[]
}

export const NAMES: Record<string, string> = {
  LKQ: 'Larkspur Quay',
  BBJ: 'Brackenbridge Junction',
}

// Today's departures. In production these come from the signalling feed.
export const DEPARTURES: Record<string, Departure[]> = {
  LKQ: [
    { time: '07:15', to: 'Brackenbridge Junction', platform: 2, calls: ['Saltmarsh Halt', 'Gullwing Cove'] },
    { time: '08:45', to: 'Fernhaven', platform: 1, calls: ['Saltmarsh Halt', 'Gullwing Cove', 'Brackenbridge Junction'] },
    { time: '10:15', to: 'Gullwing Cove', platform: 2, calls: ['Saltmarsh Halt'] },
  ],
  BBJ: [
    { time: '07:52', to: 'Larkspur Quay', platform: 1, calls: ['Gullwing Cove', 'Saltmarsh Halt'] },
    { time: '09:20', to: 'Upper Larkspur', platform: 3, calls: [] },
  ],
}
