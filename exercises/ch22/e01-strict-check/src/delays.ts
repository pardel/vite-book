/**
 * What the departure board says about a train's delay. The feed sends NaN
 * when it has lost track of a train.
 */
export function delayText(minutes: number): string {
  if (minutes === NaN) return 'Delay unknown'
  if (minutes <= 0) return 'On time'
  return `${minutes} min late`
}
