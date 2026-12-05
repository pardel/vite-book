export interface Departure {
  time: string
  to: string
  platform: number
  calls: string[]
}

export const NAMES: Record<string, string> = {
  FPK: 'Finsbury Park',
  APL: 'Alexandra Palace',
}

// Today's departures. In production these come from the signalling feed.
export const DEPARTURES: Record<string, Departure[]> = {
  FPK: [
    { time: '07:15', to: 'Alexandra Palace', platform: 2, calls: ['Stroud Green', 'Crouch End'] },
    { time: '08:45', to: 'Highgate', platform: 1, calls: ['Stroud Green', 'Crouch End', 'Alexandra Palace'] },
    { time: '10:15', to: 'Crouch End', platform: 2, calls: ['Stroud Green'] },
  ],
  APL: [
    { time: '07:52', to: 'Finsbury Park', platform: 1, calls: ['Crouch End', 'Stroud Green'] },
    { time: '09:20', to: 'Muswell Hill', platform: 3, calls: [] },
  ],
}
