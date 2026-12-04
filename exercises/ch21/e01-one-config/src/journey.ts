export interface Leg {
  from: string
  to: string
  departs: string
  arrives: string
}

const minutes = (time: string): number => {
  const [hours, mins] = time.split(':').map(Number)
  return hours * 60 + mins
}

/** How long a journey takes, from the first departure to the last arrival. */
export function duration(legs: Leg[]): number {
  if (legs.length === 0) return 0
  return minutes(legs[legs.length - 1].arrives) - minutes(legs[0].departs)
}

/** The longest wait between two legs, in minutes. */
export function longestChange(legs: Leg[]): number {
  let longest = 0
  for (let i = 1; i < legs.length; i++) {
    longest = Math.max(longest, minutes(legs[i].departs) - minutes(legs[i - 1].arrives))
  }
  return longest
}
