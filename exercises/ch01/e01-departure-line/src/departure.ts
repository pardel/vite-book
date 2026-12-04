// 1.1 Departure line
//
// The board at Larkspur Quay shows one line per train:
//
//   10:42  Saltmarsh Halt    P2  in 7 min
//
// Write the two functions below, then run `npm run check 1.1`.
// To see the board in your browser, run `npm run yard 1.1`.

export interface Departure {
  /** 24-hour clock time, "HH:MM". */
  time: string
  destination: string
  platform: number
}

/**
 * Whole minutes from `now` until `time`. Both are "HH:MM" on the same day.
 * The answer is negative if the train has already left.
 *
 *   minutesUntil('10:35', '10:42') === 7
 *   minutesUntil('10:50', '10:42') === -8
 */
export function minutesUntil(now: string, time: string): number {
  throw new Error('Not built yet: minutesUntil (exercise 1.1)')
}

/**
 * One line for the board, made of four parts with two spaces between them:
 *
 *   1. the departure time;
 *   2. the destination, padded with spaces to exactly 16 characters
 *      (a longer name is cut to 15 characters followed by "…");
 *   3. "P" and the platform number;
 *   4. the status: "Departed" if the train has left, "Due" if it leaves
 *      in 0 or 1 minutes, otherwise "in N min".
 *
 *   formatDeparture({ time: '10:42', destination: 'Saltmarsh Halt', platform: 2 }, '10:35')
 *     === '10:42  Saltmarsh Halt    P2  in 7 min'
 */
export function formatDeparture(departure: Departure, now: string): string {
  throw new Error('Not built yet: formatDeparture (exercise 1.1)')
}
