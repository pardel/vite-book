// Running times along the line. Small, and needed by the front page as
// well as the planner, so it lives in a module of its own.

/** Minutes from Finsbury Park to each station. */
export const runningTimes: Record<string, number> = {
  'Stroud Green': 16,
  'Crouch End': 31,
  Highgate: 47,
  'Muswell Hill': 62,
  'Alexandra Palace': 75,
}

/** Minutes from Finsbury Park to `station`. */
export function journeyTime(station: string): number {
  return runningTimes[station] ?? 0
}
