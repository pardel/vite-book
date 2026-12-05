// Running times along the line. Small, and needed by the front page as
// well as the planner, so it lives in a module of its own.

/** Minutes from Larkspur Quay to each station. */
export const runningTimes: Record<string, number> = {
  'Saltmarsh Halt': 16,
  'Gullwing Cove': 31,
  Fernhaven: 47,
  'Upper Larkspur': 62,
  'Brackenbridge Junction': 75,
}

/** Minutes from Larkspur Quay to `station`. */
export function journeyTime(station: string): number {
  return runningTimes[station] ?? 0
}
